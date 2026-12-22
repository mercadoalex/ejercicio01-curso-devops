# Sube el sitio compilado (dist) al bucket de forma declarativa.
# Terraform agrega, cambia y borra archivos según lo que haya en dist.
variable "bucket" {
  type = string
}

variable "shell_dir" {
  description = "dist/shell/browser"
  type        = string
}

variable "mfe_dir" {
  description = "dist/mfe-empresa/browser (se sube a la carpeta mfe/)"
  type        = string
}

variable "api_url" {
  description = "URL de la API que el sitio escribe en config.json."
  type        = string
}

locals {
  tipos = {
    html  = "text/html; charset=utf-8"
    js    = "text/javascript; charset=utf-8"
    mjs   = "text/javascript; charset=utf-8"
    css   = "text/css; charset=utf-8"
    json  = "application/json"
    txt   = "text/plain; charset=utf-8"
    ico   = "image/x-icon"
    svg   = "image/svg+xml"
    png   = "image/png"
    jpg   = "image/jpeg"
    woff  = "font/woff"
    woff2 = "font/woff2"
    ttf   = "font/ttf"
    map   = "application/json"
  }

  # config.json se genera abajo con la URL real de la API.
  archivos_shell = { for f in fileset(var.shell_dir, "**") : f => "${var.shell_dir}/${f}" if f != "config.json" }
  archivos_mfe   = { for f in fileset(var.mfe_dir, "**") : "mfe/${f}" => "${var.mfe_dir}/${f}" }
  archivos       = merge(local.archivos_shell, local.archivos_mfe)
}

# Evita borrar el sitio si alguien corre Terraform sin compilar antes.
resource "terraform_data" "requiere_build" {
  lifecycle {
    precondition {
      condition     = fileexists("${var.shell_dir}/index.html") && fileexists("${var.mfe_dir}/main.js")
      error_message = "No existe dist. Corre npm run build antes de Terraform."
    }
  }
}

resource "aws_s3_object" "archivo" {
  for_each = local.archivos

  bucket       = var.bucket
  key          = each.key
  source       = each.value
  source_hash  = filemd5(each.value)
  content_type = lookup(local.tipos, lower(element(split(".", each.key), length(split(".", each.key)) - 1)), "application/octet-stream")

  # index.html: siempre fresco. mfe/: 5 minutos (sin hash). Archivos con hash: 1 año.
  cache_control = (
    each.key == "index.html" ? "no-cache" :
    startswith(each.key, "mfe/") ? "public, max-age=300" :
    can(regex("-[A-Z0-9]{8}\\.(js|css)$", each.key)) ? "public, max-age=31536000, immutable" :
    "public, max-age=3600"
  )

  depends_on = [terraform_data.requiere_build]
}

resource "aws_s3_object" "config" {
  bucket        = var.bucket
  key           = "config.json"
  content       = jsonencode({ apiUrl = var.api_url })
  content_type  = "application/json"
  cache_control = "no-cache"
}

output "archivos_subidos" {
  value = length(local.archivos) + 1
}
