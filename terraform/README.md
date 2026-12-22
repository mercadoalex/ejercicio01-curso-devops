# Terraform

Infraestructura del sitio estático en AWS, región `mx-central-1` (Querétaro).

## Estructura

| Carpeta                     | Qué crea                                                            |
| --------------------------- | ------------------------------------------------------------------- |
| `modules/s3-website`        | Bucket S3 público con hosting de sitio web y la URL de salida       |
| `modules/vpc`               | VPC, subred pública, internet gateway y tabla de rutas              |
| `modules/iam-github-deploy` | Rol IAM que GitHub Actions asume (OIDC) para subir `dist` al bucket |
| `envs/dev`                  | Usa los tres módulos para el ambiente `dev`                         |
| `envs/prod`                 | Lo mismo para `prod`                                                |

## Uso (un comando a la vez)

```
cd terraform/envs/dev && terraform init
```

```
cd terraform/envs/dev && terraform plan
```

```
cd terraform/envs/dev && terraform apply
```

Al terminar, `terraform output url_sitio` muestra la URL pública.

Deshacer todo (borra el bucket y su contenido): `terraform destroy`.

## Pipeline

1. `npm run build` crea `dist/shell/browser` y `dist/mfe-empresa/browser`.
2. El job sube el contenido de `dist/shell/browser` a la raíz del bucket.
3. El job sube el contenido de `dist/mfe-empresa/browser` a la carpeta `mfe/` del mismo bucket. El shell busca el microfrontend en `/mfe/main.js`.
4. El job usa el rol de `rol_deploy_arn`. Guárdalo como variable `AWS_ROLE_ARN` del ambiente `dev` de GitHub.

## Notas

- El bucket es **público a propósito** y solo sirve **HTTP**. No guardes datos privados en él.
- La VPC y la subred no las usa el sitio estático. Quedan listas para la API.
- El proveedor OIDC de GitHub es uno por cuenta. `dev` lo crea y `prod` lo reutiliza (`create_oidc_provider = false`).
- El estado de Terraform es local y no se sube a git. Para trabajar en equipo, moverlo a un bucket S3 (ver `versions.tf`).
