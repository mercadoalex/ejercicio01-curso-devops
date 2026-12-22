# Sitio web estático en S3, PÚBLICO a propósito (solo HTTP, sin CloudFront).
resource "aws_s3_bucket" "site" {
  bucket        = var.bucket_name
  force_destroy = true # permite borrar el bucket aunque tenga archivos (dist)
  tags          = var.tags
}

# Quita el bloqueo de acceso público; sin esto la política pública se rechaza.
resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_ownership_controls" "site" {
  bucket = aws_s3_bucket.site.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

# Lectura pública de los objetos (solo GetObject, no listar).
data "aws_iam_policy_document" "public_read" {
  statement {
    sid       = "LecturaPublica"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket     = aws_s3_bucket.site.id
  policy     = data.aws_iam_policy_document.public_read.json
  depends_on = [aws_s3_bucket_public_access_block.site]
}

# index.html como inicio y como error: así las rutas de Angular (/ranking) no dan 404.
resource "aws_s3_bucket_website_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "index.html"
  }
}
