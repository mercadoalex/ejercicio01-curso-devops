# API Express en AWS Lambda con Function URL pública (HTTPS).
variable "name" {
  description = "Nombre de la función (por ejemplo clientes-dev-api)."
  type        = string
}

variable "source_dir" {
  description = "Carpeta del código (server/), con node_modules ya instalado."
  type        = string
}

variable "role_arn" {
  description = "Rol de ejecución (se crea a mano en la pila identity)."
  type        = string
}

variable "data_bucket" {
  type = string
}

variable "data_key" {
  type = string
}

variable "allowed_origins" {
  description = "Orígenes que pueden llamar la API desde el navegador (CORS)."
  type        = list(string)
}

variable "reserved_concurrency" {
  description = "1 = una sola copia (evita escrituras que se pisan). -1 = sin reserva (cuentas nuevas con límite bajo)."
  type        = number
  default     = -1
}

variable "log_retention_days" {
  type    = number
  default = 7
}

variable "tags" {
  type    = map(string)
  default = {}
}

# Falla con un mensaje claro si no se instalaron las dependencias de la API.
resource "terraform_data" "requiere_dependencias" {
  lifecycle {
    precondition {
      condition     = fileexists("${var.source_dir}/node_modules/express/package.json")
      error_message = "Faltan las dependencias de la API. Corre: npm ci --omit=dev en la carpeta server."
    }
  }
}

data "archive_file" "codigo" {
  type        = "zip"
  source_dir  = var.source_dir
  output_path = "${path.root}/.build/${var.name}.zip"
  excludes    = ["package-lock.json"]
  depends_on  = [terraform_data.requiere_dependencias]
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${var.name}"
  retention_in_days = var.log_retention_days
  tags              = var.tags
}

resource "aws_lambda_function" "api" {
  function_name                  = var.name
  role                           = var.role_arn
  runtime                        = "nodejs22.x"
  handler                        = "lambda.handler"
  filename                       = data.archive_file.codigo.output_path
  source_code_hash               = data.archive_file.codigo.output_base64sha256
  memory_size                    = 256
  timeout                        = 10
  reserved_concurrent_executions = var.reserved_concurrency
  tags                           = var.tags

  environment {
    variables = {
      DATA_BUCKET = var.data_bucket
      DATA_KEY    = var.data_key
      NODE_ENV    = "production"
    }
  }

  depends_on = [aws_cloudwatch_log_group.api]
}

resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"

  cors {
    allow_origins = var.allowed_origins
    allow_methods = ["GET", "POST", "PUT", "DELETE"]
    allow_headers = ["content-type"]
    max_age       = 300
  }
}

# Desde octubre de 2025 una Function URL pública necesita los dos permisos.
# invoked_via_function_url: solo se puede invocar por la URL, no por otras vías.
# AWS puede agregar por su cuenta "FunctionURLAllowInvokeAction" al crear la URL;
# por eso nuestro permiso usa otro statement_id y no choca (409 ResourceConflict).
resource "aws_lambda_permission" "url_publica" {
  statement_id           = "FunctionURLAllowPublicAccess"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.api.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "invocar_por_url" {
  statement_id             = "TerraformFunctionUrlInvoke"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.api.function_name
  principal                = "*"
  invoked_via_function_url = true
}

output "function_name" {
  value = aws_lambda_function.api.function_name
}

output "url" {
  description = "URL de la API, sin la diagonal final."
  value       = trimsuffix(aws_lambda_function_url.api.function_url, "/")
}
