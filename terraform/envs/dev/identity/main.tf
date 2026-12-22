data "aws_caller_identity" "actual" {}

locals {
  ambiente = "dev"
  nombre   = "${var.proyecto}-${local.ambiente}"
  tags = {
    Proyecto = var.proyecto
    Ambiente = local.ambiente
    Gestion  = "terraform"
  }
  # Debe coincidir con el nombre que arma la pila app.
  bucket_sitio = "${local.nombre}-sitio-${data.aws_caller_identity.actual.account_id}"
}

module "deploy" {
  source               = "../../../modules/iam-github-deploy"
  name                 = local.nombre
  github_repo          = var.github_repo
  github_sub_prefixes  = var.github_sub_prefixes
  github_environment   = local.ambiente
  bucket_arn           = "arn:aws:s3:::${local.bucket_sitio}"
  create_oidc_provider = var.create_oidc_provider

  terraform_permissions = true
  state_bucket          = var.state_bucket
  state_key_prefix      = "${var.proyecto}/${local.ambiente}"
  site_bucket_prefix    = "${local.nombre}-sitio-"
  resource_name_prefix  = local.nombre
}
