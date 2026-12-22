# Terraform

Infraestructura del sitio estático en AWS. El ambiente `dev` va en **Ohio (`us-east-2`)**.

## Estructura

| Carpeta                     | Qué crea                                                             | Quién la aplica |
| --------------------------- | -------------------------------------------------------------------- | --------------- |
| `bootstrap`                 | Bucket privado para guardar el estado de Terraform                   | Tú, una vez     |
| `envs/dev/identity`         | Proveedor OIDC de GitHub y rol IAM del pipeline                      | Tú, una vez     |
| `envs/dev/app`              | Sitio: bucket S3 público con URL de salida, VPC y subred pública     | El pipeline     |
| `envs/prod`                 | Todo en una sola pila. Todavía no está en el pipeline                | Tú              |
| `modules/s3-website`        | Bucket público con hosting de sitio web (rutas de Angular sin 404)   | -               |
| `modules/vpc`               | VPC, subred pública, internet gateway y rutas                        | -               |
| `modules/iam-github-deploy` | Rol que GitHub asume por OIDC (sin claves). Opcional: permisos de TF | -               |

Por qué dos pilas en `dev`: el pipeline no puede tocar IAM. Así no puede cambiar sus propios permisos.

## Cómo corre el pipeline

Archivo: `.github/workflows/deploy-dev.yml`.

1. Se dispara al fusionar a una rama `sprint/**` o a mano (Actions, "Deploy dev").
2. Corre las pruebas del CI (formato, lint, pruebas, compilación). Si fallan, no se despliega.
3. Compila el sitio y crea `dist`.
4. Asume el rol de AWS por OIDC.
5. Ejecuta `terraform init`, `validate`, `plan` y `apply` en `envs/dev/app`.
6. Sube el shell a la raíz del bucket y el microfrontend a la carpeta `mfe/`.
7. Escribe la URL del sitio en el resumen de la corrida.

El pipeline lee dos variables del ambiente `dev` de GitHub: `ENV` (valor `dev`) y `REGION` (valor `us-east-2`). `REGION` elige dónde se crea el sitio. El bucket de estado se queda en `us-east-2`.

`ENV` se usa para elegir la carpeta de Terraform (`envs/ENV/app`), la ruta del estado (`clientes/ENV/app.tfstate`) y la variable `ambiente`. Si `ENV` no vale `dev` o falta `REGION`, el pipeline se detiene.

Cambiar `REGION` cuando el sitio ya existe obliga a recrear el bucket: corre primero `terraform destroy` en la región vieja.

Se apaga con `gh variable set CI_ENABLED --body false`.

## Puesta en marcha (una sola vez, a mano)

Necesitas credenciales de AWS con permisos de administrador en tu terminal. Un comando a la vez.

1. Ver la cuenta:

```
aws sts get-caller-identity
```

2. Crear el bucket del estado:

```
cd terraform/bootstrap && terraform init && terraform apply
```

3. Anotar la salida `bucket_estado`. Crear la identidad del pipeline (cambia `NOMBRE_DEL_BUCKET` por ese valor):

```
cd terraform/envs/dev/identity && terraform init && terraform apply -var="state_bucket=NOMBRE_DEL_BUCKET"
```

4. Guardar dos variables en el ambiente `dev` de GitHub (valores de las salidas `bucket_estado` y `rol_deploy_arn`):

```
gh variable set TF_STATE_BUCKET --env dev --body "NOMBRE_DEL_BUCKET"
```

```
gh variable set AWS_ROLE_ARN --env dev --body "ARN_DEL_ROL"
```

5. Lanzar el despliegue: fusiona a `sprint/02` o usa "Run workflow" en Deploy dev.

## Notas

- El bucket del sitio es **público a propósito** y solo sirve **HTTP**. No guardes datos privados ahí.
- Si la cuenta tiene "Block Public Access" activo a nivel de cuenta, S3 rechazará la política pública.
- La VPC no la usa el sitio estático. Queda lista para la API.
- El proveedor OIDC de GitHub es uno por cuenta. Si ya existe, usa `-var="create_oidc_provider=false"` en el paso 3.
- El rol del pipeline puede crear y borrar buckets con el prefijo `clientes-dev-sitio-`, tocar la VPC y escribir en `clientes/dev/` del bucket de estado.
- Deshacer el sitio: ejecuta `terraform destroy` en `envs/dev/app`. Deshacer la identidad: lo mismo en `envs/dev/identity`.
- El repo usa el formato inmutable de GitHub para la identidad OIDC (`repo:mercadoalex@1033792/ejercicio01-curso-devops@1505949105`). El rol acepta ese formato y el clásico. Si el pipeline da `Not authorized to perform sts:AssumeRoleWithWebIdentity`, revisa `sub_claim_prefix` con `gh api repos/mercadoalex/ejercicio01-curso-devops/actions/oidc/customization/sub`.
