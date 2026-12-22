data "aws_caller_identity" "actual" {}

locals {
  ambiente = var.ambiente
  nombre   = "${var.proyecto}-${local.ambiente}"
  cuenta   = data.aws_caller_identity.actual.account_id
  raiz     = "${path.root}/../../../.." # raíz del repositorio
  tags = {
    Proyecto = var.proyecto
    Ambiente = local.ambiente
    Gestion  = "terraform"
  }
}

# Sitio estático público. El nombre lleva el id de cuenta para ser único en todo AWS.
module "sitio" {
  source      = "../../../modules/s3-website"
  bucket_name = "${local.nombre}-sitio-${local.cuenta}"
}

# Datos de la API: bucket privado con clientes.json.
module "datos" {
  source        = "../../../modules/s3-data"
  bucket_name   = "${local.nombre}-datos-${local.cuenta}"
  seed_file     = "${local.raiz}/data/clientes.json"
  force_destroy = true # dev: datos de prueba
}

# API: Lambda + Function URL. El rol se crea a mano en la pila identity.
module "api" {
  source               = "../../../modules/lambda-api"
  name                 = "${local.nombre}-api"
  source_dir           = "${local.raiz}/server"
  role_arn             = "arn:aws:iam::${local.cuenta}:role/${local.nombre}-api-lambda"
  data_bucket          = module.datos.bucket_name
  data_key             = module.datos.data_key
  allowed_origins      = [module.sitio.website_url]
  reserved_concurrency = var.lambda_reserved_concurrency
}

# Contenido del sitio (dist) y config.json con la URL de la API.
module "contenido" {
  source    = "../../../modules/site-content"
  bucket    = module.sitio.bucket_name
  shell_dir = "${local.raiz}/dist/shell/browser"
  mfe_dir   = "${local.raiz}/dist/mfe-empresa/browser"
  api_url   = module.api.url

  depends_on = [module.sitio]
}

module "red" {
  source = "../../../modules/vpc"
  name   = local.nombre
}
