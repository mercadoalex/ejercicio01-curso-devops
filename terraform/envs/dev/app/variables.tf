variable "region" {
  description = "Región donde se crea el sitio. El pipeline la toma de la variable REGION de GitHub (dev = us-east-2)."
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

variable "lambda_reserved_concurrency" {
  description = "1 = una sola copia de la Lambda (las escrituras al JSON no se pisan). -1 = sin reserva: úsalo si tu cuenta tiene límite bajo de concurrencia."
  type        = number
  default     = -1
}
