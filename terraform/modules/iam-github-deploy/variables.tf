variable "name" {
  description = "Prefijo para los nombres."
  type        = string
}

variable "github_repo" {
  description = "Repositorio en formato dueño/nombre."
  type        = string
}

variable "github_environment" {
  description = "Ambiente de GitHub que puede asumir el rol (dev o prod)."
  type        = string
}

variable "bucket_arn" {
  description = "Bucket al que el pipeline puede subir el sitio."
  type        = string
}

variable "create_oidc_provider" {
  description = "Crear el proveedor OIDC de GitHub. Solo puede haber uno por cuenta: ponlo en false si ya existe."
  type        = bool
  default     = true
}

variable "tags" {
  type    = map(string)
  default = {}
}
