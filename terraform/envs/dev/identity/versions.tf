terraform {
  required_version = ">= 1.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Esta pila se aplica a mano (estado local). El pipeline NO la toca, así no puede cambiar sus propios permisos.
provider "aws" {
  region = var.region

  default_tags {
    tags = local.tags
  }
}
