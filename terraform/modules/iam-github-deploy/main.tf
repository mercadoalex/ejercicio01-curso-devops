# Rol que GitHub Actions asume por OIDC (sin claves guardadas) para subir dist a S3.
locals {
  oidc_url = "https://token.actions.githubusercontent.com"
}

resource "aws_iam_openid_connect_provider" "github" {
  count          = var.create_oidc_provider ? 1 : 0
  url            = local.oidc_url
  client_id_list = ["sts.amazonaws.com"]
  tags           = var.tags
}

data "aws_caller_identity" "actual" {}

locals {
  oidc_arn = var.create_oidc_provider ? aws_iam_openid_connect_provider.github[0].arn : "arn:aws:iam::${data.aws_caller_identity.actual.account_id}:oidc-provider/token.actions.githubusercontent.com"
}

data "aws_iam_policy_document" "confianza" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.oidc_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    # Solo este repositorio y solo este ambiente de GitHub.
    # GitHub puede mandar el formato clásico (repo:dueño/nombre) o el inmutable con IDs
    # (repo:dueño@ID/nombre@ID). Se aceptan los dos, siempre con valor exacto.
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values = concat(
        ["repo:${var.github_repo}:environment:${var.github_environment}"],
        [for p in var.github_sub_prefixes : "${p}:environment:${var.github_environment}"]
      )
    }
  }
}

resource "aws_iam_role" "deploy" {
  name               = "${var.name}-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.confianza.json
  tags               = var.tags
}

# Mínimo permiso: listar el bucket y subir o borrar archivos en él.
data "aws_iam_policy_document" "subir_sitio" {
  statement {
    actions   = ["s3:ListBucket"]
    resources = [var.bucket_arn]
  }

  statement {
    actions   = ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"]
    resources = ["${var.bucket_arn}/*"]
  }
}

resource "aws_iam_role_policy" "subir_sitio" {
  name   = "subir-sitio-s3"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.subir_sitio.json
}

# Permisos para que el pipeline ejecute Terraform sobre la pila app.
# No incluye IAM: el pipeline no puede crear ni cambiar roles.
data "aws_iam_policy_document" "terraform" {
  count = var.terraform_permissions ? 1 : 0

  # Estado de Terraform: solo su carpeta.
  statement {
    sid       = "EstadoListar"
    actions   = ["s3:ListBucket"]
    resources = ["arn:aws:s3:::${var.state_bucket}"]

    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["${var.state_key_prefix}/*"]
    }
  }

  statement {
    sid       = "EstadoLeerEscribir"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["arn:aws:s3:::${var.state_bucket}/${var.state_key_prefix}/*"]
  }

  # Buckets del sitio y de datos (crear, configurar, subir archivos y borrar).
  statement {
    sid     = "BucketsDelProyecto"
    actions = ["s3:*"]
    resources = flatten([
      for p in concat([var.site_bucket_prefix], var.extra_bucket_prefixes) : [
        "arn:aws:s3:::${p}*",
        "arn:aws:s3:::${p}*/*",
      ]
    ])
  }

  # API: funciones Lambda del proyecto y su Function URL.
  dynamic "statement" {
    for_each = var.lambda_role_arn == "" ? [] : [1]
    content {
      sid       = "Lambda"
      actions   = ["lambda:*"]
      resources = ["arn:aws:lambda:*:${data.aws_caller_identity.actual.account_id}:function:${var.resource_name_prefix}-*"]
    }
  }

  # Entregar a Lambda SOLO su rol (creado a mano en identity), no cualquier rol.
  dynamic "statement" {
    for_each = var.lambda_role_arn == "" ? [] : [1]
    content {
      sid       = "PasarRolLambda"
      actions   = ["iam:PassRole"]
      resources = [var.lambda_role_arn]

      condition {
        test     = "StringEquals"
        variable = "iam:PassedToService"
        values   = ["lambda.amazonaws.com"]
      }
    }
  }

  # Logs de la Lambda.
  dynamic "statement" {
    for_each = var.lambda_role_arn == "" ? [] : [1]
    content {
      sid     = "LogsLambda"
      actions = ["logs:*"]
      resources = [
        "arn:aws:logs:*:${data.aws_caller_identity.actual.account_id}:log-group:/aws/lambda/${var.resource_name_prefix}-*",
        "arn:aws:logs:*:${data.aws_caller_identity.actual.account_id}:log-group:/aws/lambda/${var.resource_name_prefix}-*:*",
      ]
    }
  }

  dynamic "statement" {
    for_each = var.lambda_role_arn == "" ? [] : [1]
    content {
      sid       = "LogsListar"
      actions   = ["logs:DescribeLogGroups"]
      resources = ["*"]
    }
  }

  # Red: VPC, subred pública, gateway y rutas.
  statement {
    sid = "Red"
    actions = [
      "ec2:Describe*",
      "ec2:CreateVpc", "ec2:DeleteVpc", "ec2:ModifyVpcAttribute",
      "ec2:CreateSubnet", "ec2:DeleteSubnet", "ec2:ModifySubnetAttribute",
      "ec2:CreateInternetGateway", "ec2:DeleteInternetGateway",
      "ec2:AttachInternetGateway", "ec2:DetachInternetGateway",
      "ec2:CreateRouteTable", "ec2:DeleteRouteTable",
      "ec2:CreateRoute", "ec2:DeleteRoute",
      "ec2:AssociateRouteTable", "ec2:DisassociateRouteTable",
      "ec2:CreateTags", "ec2:DeleteTags",
    ]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "terraform" {
  count  = var.terraform_permissions ? 1 : 0
  name   = "ejecutar-terraform"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.terraform[0].json
}
