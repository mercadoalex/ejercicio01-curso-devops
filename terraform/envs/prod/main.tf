data "aws_caller_identity" "actual" {}

locals {
  ambiente = "prod"
  nombre   = "${var.proyecto}-${local.ambiente}"
  tags = {
    Proyecto = var.proyecto
    Ambiente = local.ambiente
    Gestion  = "terraform"
  }
}

# Sitio estático público. El nombre lleva el id de cuenta para ser único en todo AWS.
module "sitio" {
  source      = "../../modules/s3-website"
  bucket_name = "${local.nombre}-sitio-${data.aws_caller_identity.actual.account_id}"
}

# Red: VPC con subred pública.
module "red" {
  source = "../../modules/vpc"
  name   = local.nombre
}

# Rol para que GitHub Actions suba dist al bucket.
module "deploy" {
  source               = "../../modules/iam-github-deploy"
  name                 = local.nombre
  github_repo          = var.github_repo
  github_environment   = local.ambiente
  bucket_arn           = module.sitio.bucket_arn
  create_oidc_provider = var.create_oidc_provider
}
