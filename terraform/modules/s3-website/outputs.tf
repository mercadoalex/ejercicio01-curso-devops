output "bucket_name" {
  value = aws_s3_bucket.site.id
}

output "bucket_arn" {
  value = aws_s3_bucket.site.arn
}

output "website_url" {
  description = "URL pública del sitio (HTTP)."
  value       = "http://${aws_s3_bucket_website_configuration.site.website_endpoint}"
}
