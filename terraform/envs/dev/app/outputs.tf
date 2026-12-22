output "url_sitio" {
  description = "URL pública del sitio."
  value       = module.sitio.website_url
}

output "bucket" {
  value = module.sitio.bucket_name
}

output "vpc_id" {
  value = module.red.vpc_id
}

output "subnet_publica_id" {
  value = module.red.public_subnet_id
}
