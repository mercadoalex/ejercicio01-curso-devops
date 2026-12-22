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

variable "github_sub_prefixes" {
  description = "Prefijo inmutable del repo. Se lee con: gh api repos/DUEÑO/REPO/actions/oidc/customization/sub (campo sub_claim_prefix)."
  type        = list(string)
  default     = ["repo:mercadoalex@1033792/ejercicio01-curso-devops@1505949105"]
}
