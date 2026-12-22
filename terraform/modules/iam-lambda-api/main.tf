# Rol de ejecución de la Lambda de la API.
# Mínimo permiso: escribir sus logs y leer/escribir SOLO el archivo de clientes.
variable "name" {
  description = "Prefijo para los nombres (por ejemplo clientes-dev)."
  type        = string
}

variable "data_bucket" {
  description = "Bucket privado de datos."
  type        = string
}

variable "data_key" {
  description = "Objeto con la lista de clientes."
  type        = string
  default     = "clientes.json"
}

variable "tags" {
  type    = map(string)
  default = {}
}

data "aws_caller_identity" "actual" {}

data "aws_iam_policy_document" "confianza" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda" {
  name               = "${var.name}-api-lambda"
  assume_role_policy = data.aws_iam_policy_document.confianza.json
  tags               = var.tags
}

data "aws_iam_policy_document" "permisos" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["arn:aws:logs:*:${data.aws_caller_identity.actual.account_id}:log-group:/aws/lambda/${var.name}-api:*"]
  }

  statement {
    sid       = "DatosClientes"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["arn:aws:s3:::${var.data_bucket}/${var.data_key}"]
  }

  # Sin ListBucket, S3 responde 403 (no 404) si el archivo falta; con esto la API arranca con lista vacía.
  statement {
    sid       = "ListarDatos"
    actions   = ["s3:ListBucket"]
    resources = ["arn:aws:s3:::${var.data_bucket}"]
  }
}

resource "aws_iam_role_policy" "permisos" {
  name   = "api-clientes"
  role   = aws_iam_role.lambda.id
  policy = data.aws_iam_policy_document.permisos.json
}

output "role_arn" {
  value = aws_iam_role.lambda.arn
}
