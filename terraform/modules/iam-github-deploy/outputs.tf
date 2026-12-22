output "role_arn" {
  description = "Rol que usa el pipeline (variable AWS_ROLE_ARN en GitHub)."
  value       = aws_iam_role.deploy.arn
}
