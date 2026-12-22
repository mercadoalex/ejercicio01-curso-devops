variable "bucket_name" {
  description = "Nombre único global del bucket."
  type        = string
}

variable "tags" {
  description = "Etiquetas para todos los recursos."
  type        = map(string)
  default     = {}
}
