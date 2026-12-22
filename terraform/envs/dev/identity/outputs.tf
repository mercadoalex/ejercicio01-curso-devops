output "rol_deploy_arn" {
  description = "Guardar como variable AWS_ROLE_ARN del ambiente dev en GitHub."
  value       = module.deploy.role_arn
}
