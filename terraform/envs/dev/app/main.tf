data "aws_caller_identity" "actual" {}

locals {
  ambiente = var.ambiente
  nombre   = "${var.proyecto}-${local.ambiente}"
  tags = {
    Proyecto = var.proyecto
    Ambiente = local.ambiente
    Gestion  = "terraform"
  }
}

# Sitio estático público. El nombre lleva el id de cuenta para ser único en todo AWS.
module "sitio" {
  source      = "../../../modules/s3-website"
  bucket_name = "${local.nombre}-sitio-${data.aws_caller_identity.actual.account_id}"
}

module "red" {
  source = "../../../modules/vpc"
  name   = local.nombre
}
