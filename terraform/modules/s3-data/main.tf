# Bucket PRIVADO con el archivo de clientes que usa la API.
variable "bucket_name" {
  type = string
}

variable "seed_file" {
  description = "Archivo JSON inicial. Se sube solo al crear; después lo cambia la API."
  type        = string
}

variable "data_key" {
  type    = string
  default = "clientes.json"
}

variable "force_destroy" {
  description = "Permite borrar el bucket con datos (true solo en dev)."
  type        = bool
  default     = false
}

variable "tags" {
  type    = map(string)
  default = {}
}

resource "aws_s3_bucket" "datos" {
  bucket        = var.bucket_name
  force_destroy = var.force_destroy
  tags          = var.tags
}

resource "aws_s3_bucket_public_access_block" "datos" {
  bucket                  = aws_s3_bucket.datos.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Versiones: si una escritura sale mal, se puede volver a la anterior.
resource "aws_s3_bucket_versioning" "datos" {
  bucket = aws_s3_bucket.datos.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "datos" {
  bucket = aws_s3_bucket.datos.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Guarda solo las últimas versiones viejas por 30 días.
resource "aws_s3_bucket_lifecycle_configuration" "datos" {
  bucket     = aws_s3_bucket.datos.id
  depends_on = [aws_s3_bucket_versioning.datos]

  rule {
    id     = "versiones-viejas"
    status = "Enabled"

    filter {}

    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }
}

# Datos iniciales. ignore_changes: Terraform no pisa lo que la API ya guardó.
resource "aws_s3_object" "semilla" {
  bucket       = aws_s3_bucket.datos.id
  key          = var.data_key
  source       = var.seed_file
  content_type = "application/json"

  lifecycle {
    ignore_changes = [source, source_hash, etag, content, content_type, metadata]
  }
}

output "bucket_name" {
  value = aws_s3_bucket.datos.id
}

output "bucket_arn" {
  value = aws_s3_bucket.datos.arn
}

output "data_key" {
  value = var.data_key
}
