data "aws_caller_identity" "actual" {}

locals {
  ambiente = "dev"
  nombre   = "${var.proyecto}-${local.ambiente}"
  tags = {
    Proyecto = var.proyecto
    Ambiente = local.ambiente
    Gestion  = "terraform"
  }
  # Deben coincidir con los nombres que arma la pila app.
  bucket_sitio = "${local.nombre}-sitio-${data.aws_caller_identity.actual.account_id}"
  bucket_datos = "${local.nombre}-datos-${data.aws_caller_identity.actual.account_id}"
}

# Rol que usa la Lambda de la API al correr.
module "lambda_api" {
  source      = "../../../modules/iam-lambda-api"
  name        = local.nombre
  data_bucket = local.bucket_datos
}

# Rol que usa el pipeline de GitHub Actions.
module "deploy" {
  source               = "../../../modules/iam-github-deploy"
  name                 = local.nombre
  github_repo          = var.github_repo
  github_sub_prefixes  = var.github_sub_prefixes
  github_environment   = local.ambiente
  bucket_arn           = "arn:aws:s3:::${local.bucket_sitio}"
  create_oidc_provider = var.create_oidc_provider

  terraform_permissions = true
  state_bucket          = var.state_bucket
  state_key_prefix      = "${var.proyecto}/${local.ambiente}"
  site_bucket_prefix    = "${local.nombre}-sitio-"
  extra_bucket_prefixes = ["${local.nombre}-datos-"]
  resource_name_prefix  = local.nombre
  lambda_role_arn       = module.lambda_api.role_arn
}
