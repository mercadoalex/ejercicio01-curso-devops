variable "region" {
  description = "Ohio."
  type        = string
  default     = "us-east-2"
}

variable "proyecto" {
  type    = string
  default = "clientes"
}

variable "ambiente" {
  description = "Nombre del ambiente. El pipeline lo toma de la variable ENV de GitHub."
  type        = string
  default     = "dev"

  validation {
    condition     = var.ambiente == "dev"
    error_message = "Esta pila solo despliega el ambiente dev."
  }
}
