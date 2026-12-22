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

variable "terraform_permissions" {
  description = "Si es true, el rol también puede ejecutar Terraform sobre la pila app (S3 del sitio, VPC y estado)."
  type        = bool
  default     = false
}

variable "state_bucket" {
  description = "Bucket del estado de Terraform."
  type        = string
  default     = ""
}

variable "state_key_prefix" {
  description = "Carpeta del estado dentro del bucket, por ejemplo clientes/dev."
  type        = string
  default     = ""
}

variable "site_bucket_prefix" {
  description = "Prefijo de los buckets del sitio que el rol puede crear y borrar."
  type        = string
  default     = ""
}

variable "resource_name_prefix" {
  description = "Prefijo de nombre de las funciones Lambda y sus logs (por ejemplo clientes-dev)."
  type        = string
  default     = ""
}

variable "extra_bucket_prefixes" {
  description = "Otros prefijos de bucket que el rol puede administrar (por ejemplo el bucket de datos)."
  type        = list(string)
  default     = []
}

variable "lambda_role_arn" {
  description = "Rol de ejecución de la Lambda. Si se da, el pipeline puede crear la Lambda y entregarle SOLO este rol."
  type        = string
  default     = ""
}

variable "github_sub_prefixes" {
  description = "Prefijos extra del claim sub (formato inmutable de GitHub, por ejemplo repo:dueño@ID/nombre@ID)."
  type        = list(string)
  default     = []
}
