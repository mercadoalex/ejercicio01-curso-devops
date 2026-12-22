terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # El bucket se pasa al iniciar: terraform init -backend-config="bucket=NOMBRE"
  backend "s3" {
    key          = "clientes/dev/app.tfstate"
    region       = "us-east-2" # región del bucket de estado (bootstrap), no la del sitio
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = local.tags
  }
}
