output "rol_deploy_arn" {
  description = "Guardar como variable AWS_ROLE_ARN del ambiente dev en GitHub."
  value       = module.deploy.role_arn
}

output "rol_lambda_arn" {
  description = "Rol de ejecución de la Lambda de la API (la pila app lo arma por nombre)."
  value       = module.lambda_api.role_arn
}
