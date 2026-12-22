variable "region" {
  description = "Región de AWS. mx-central-1 = México (Querétaro)."
  type        = string
  default     = "mx-central-1"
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
  description = "El proveedor OIDC de GitHub es uno por cuenta. Lo crea un solo ambiente."
  type        = bool
}
