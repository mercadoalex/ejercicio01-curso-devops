# Terraform

Infraestructura declarativa del proyecto en AWS. El ambiente `dev` va en **Ohio (`us-east-2`)**.

Terraform crea **todo**: buckets, archivos del sitio, `config.json`, datos iniciales, Lambda de la API, su URL, permisos y logs. El pipeline solo compila y ejecuta Terraform.

## Arquitectura de `dev`

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| S3S[(S3 sitio público<br/>shell + mfe + config.json)]
  U -->|HTTPS /api/*| URL[Lambda Function URL<br/>CORS solo el sitio]
  URL --> L[Lambda clientes-dev-api<br/>Express + serverless-http]
  L -->|Get/Put clientes.json| S3D[(S3 datos privado<br/>con versiones)]
  L --> CW[CloudWatch Logs<br/>7 días]
```

## Estructura

| Carpeta                     | Qué crea                                                                   | Quién la aplica |
| --------------------------- | -------------------------------------------------------------------------- | --------------- |
| `bootstrap`                 | Bucket privado para guardar el estado de Terraform                         | Tú, una vez     |
| `envs/dev/identity`         | Rol del pipeline (OIDC) y rol de ejecución de la Lambda                    | Tú, a mano      |
| `envs/dev/app`              | Sitio, contenido, datos, API, VPC y subred pública                         | El pipeline     |
| `envs/prod`                 | Solo sitio y red. Todavía no está en el pipeline                           | Tú              |
| `modules/s3-website`        | Bucket público con hosting de sitio web (rutas de Angular sin 404)         | -               |
| `modules/site-content`      | Sube `dist` al bucket (tipo de archivo y caché) y genera `config.json`     | -               |
| `modules/s3-data`           | Bucket privado con versiones y el `clientes.json` inicial                  | -               |
| `modules/lambda-api`        | Zip de `server/`, Lambda Node 22, Function URL pública con CORS y sus logs | -               |
| `modules/iam-lambda-api`    | Rol de la Lambda: solo sus logs y solo `clientes.json`                     | -               |
| `modules/iam-github-deploy` | Rol que GitHub asume por OIDC (sin claves) con permisos para la pila `app` | -               |
| `modules/vpc`               | VPC, subred pública, internet gateway y rutas                              | -               |

Por qué dos pilas en `dev`: el pipeline no puede crear roles IAM. Así no puede darse más permisos. Solo puede entregar a la Lambda **su** rol (`iam:PassRole` limitado).

## Cómo corre el pipeline

Archivo: `.github/workflows/deploy-dev.yml`.

1. Se dispara al fusionar a una rama `sprint/**` o a mano (Actions, "Deploy dev").
2. Corre las pruebas del CI (formato, lint, pruebas, compilación). Si fallan, no se despliega.
3. Compila el sitio (`dist`) e instala las dependencias de la API (`server/node_modules`).
4. Asume el rol de AWS por OIDC.
5. Ejecuta `terraform init`, `validate`, `plan` y `apply` en `envs/dev/app`.
6. Prueba `/health` y `/api/clientes` en la URL de la API.
7. Escribe las URL del sitio y de la API en el resumen de la corrida.

El pipeline lee dos variables del ambiente `dev` de GitHub: `ENV` (valor `dev`) y `REGION` (valor `us-east-2`). `REGION` elige dónde se crea todo. El bucket de estado se queda en `us-east-2`.

`ENV` se usa para elegir la carpeta de Terraform (`envs/ENV/app`), la ruta del estado (`clientes/ENV/app.tfstate`) y la variable `ambiente`. Si `ENV` no vale `dev` o falta `REGION`, el pipeline se detiene.

Cambiar `REGION` cuando todo ya existe obliga a recrear los buckets: corre primero `terraform destroy` en la región vieja.

Se apaga con `gh variable set CI_ENABLED --body false`.

## Cómo llega la URL de la API al sitio

1. Terraform crea la Lambda y su Function URL.
2. `modules/site-content` escribe `config.json` en el bucket con `{"apiUrl": "https://..."}`.
3. Angular lee `config.json` al arrancar (`projects/shell/src/app/core/api-url.ts`) y antepone esa URL a cada `/api/...`.
4. En local, `config.json` trae `apiUrl` vacío: se usa el mismo servidor Express.

## Datos

- `data/clientes.json` se sube **solo la primera vez** como datos iniciales. Después, la API es la dueña del archivo y Terraform no lo pisa (`ignore_changes`).
- El bucket de datos guarda versiones 30 días. Si algo sale mal, se puede volver a una versión anterior desde la consola de S3.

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

3. Anotar la salida `bucket_estado`. Crear o actualizar la identidad (cambia `NOMBRE_DEL_BUCKET` por ese valor):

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

**Cada vez que cambie `envs/dev/identity` o un módulo IAM**, repite el paso 3 antes de fusionar. Si no, el pipeline no tendrá los permisos nuevos.

## Notas

- El bucket del sitio es **público a propósito** y solo sirve **HTTP**. No guardes datos privados ahí.
- La API es **pública** (Function URL sin inicio de sesión). Cualquiera con la URL puede leer y cambiar clientes. Sirve para el curso, no para datos reales.
- CORS solo deja llamar la API desde la URL del sitio en el navegador. No protege contra `curl`.
- Varias copias de la Lambda a la vez pueden pisar escrituras del JSON. Para una sola copia usa `-var="lambda_reserved_concurrency=1"` (o cámbialo en `variables.tf`). Las cuentas nuevas con límite de 10 no lo permiten.
- Si la cuenta tiene "Block Public Access" activo a nivel de cuenta, S3 rechazará la política pública del sitio.
- La pila `app` usa el provider de AWS v6 (necesario para el permiso `invoked_via_function_url`).
- Para correr `terraform plan` de `app` en local, antes corre `npm run build` y `npm ci --omit=dev` en `server/`. Si falta `dist` o `server/node_modules`, Terraform se detiene con un mensaje.
- El proveedor OIDC de GitHub es uno por cuenta. Si ya existe, usa `-var="create_oidc_provider=false"` en el paso 3.
- Deshacer todo `dev`: ejecuta `terraform destroy` en `envs/dev/app` (borra sitio, API y **datos**). Deshacer la identidad: lo mismo en `envs/dev/identity`.
- El repo usa el formato inmutable de GitHub para la identidad OIDC (`repo:mercadoalex@1033792/ejercicio01-curso-devops@1505949105`). El rol acepta ese formato y el clásico. Si el pipeline da `Not authorized to perform sts:AssumeRoleWithWebIdentity`, revisa `sub_claim_prefix` con `gh api repos/mercadoalex/ejercicio01-curso-devops/actions/oidc/customization/sub`.
