terraform {
  required_version = ">= 1.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Estado local por ahora. Antes de trabajar en equipo, moverlo a S3:
  # backend "s3" { bucket = "..." key = "clientes/ENV/terraform.tfstate" region = "mx-central-1" }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = local.tags
  }
}
