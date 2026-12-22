variable "region" {
  description = "Ohio."
  type        = string
  default     = "us-east-2"
}

variable "proyecto" {
  type    = string
  default = "clientes"
}

variable "github_repo" {
  type    = string
  default = "mercadoalex/ejercicio01-curso-devops"
}

variable "create_oidc_provider" {
  description = "El proveedor OIDC de GitHub es uno por cuenta."
  type        = bool
  default     = true
}

variable "state_bucket" {
  description = "Salida bucket_estado del paso bootstrap."
  type        = string
}
