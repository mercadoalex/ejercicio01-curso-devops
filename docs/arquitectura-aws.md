# Arquitectura en AWS

## Lo que corre hoy en `dev` (Ohio, `us-east-2`)

Versión simple (opción A), creada por Terraform en `terraform/envs/dev/app`. Detalle en [terraform/README.md](../terraform/README.md).

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| S3S[(S3 sitio público<br/>shell + mfe + config.json)]
  U -->|HTTPS /api/*| URL[Lambda Function URL]
  URL --> L[Lambda clientes-dev-api]
  L --> S3D[(S3 datos privado<br/>clientes.json)]
  L --> CW[CloudWatch Logs]
  GH[GitHub Actions + OIDC] -->|terraform apply| S3S
  GH -->|terraform apply| L
```

## Destino para `prod` (región Querétaro)

Región: **Mexico (Central), `mx-central-1`**, en Querétaro.

```mermaid
flowchart TB
  U[Usuarios]

  subgraph GLOBAL["Servicios globales"]
    R53[Route 53<br/>DNS]
    ACM[ACM<br/>certificado en us-east-1]
    CF[CloudFront<br/>+ AWS WAF]
  end

  subgraph MX["AWS región mx-central-1 (Querétaro)"]
    S3[(S3<br/>shell y mfe-empresa)]
    APIGW[API Gateway<br/>HTTP API]
    L[Lambda<br/>API de clientes]
    DDB[(DynamoDB<br/>clientes)]
    SM[Secrets Manager<br/>/ SSM Parameter Store]
    CW[CloudWatch<br/>logs, métricas, alarmas]
  end

  subgraph CICD["CI/CD"]
    GH[GitHub Actions<br/>ambientes dev y prod]
    OIDC[IAM Role<br/>OIDC, sin claves]
  end

  U --> R53 --> CF
  ACM -.-> CF
  CF -->|"/ y /mfe/*"| S3
  CF -->|"/api/*"| APIGW --> L
  L --> DDB
  L --> SM
  L --> CW
  APIGW --> CW
  GH --> OIDC
  OIDC -->|"sube sitio"| S3
  OIDC -->|"despliega API"| L
  GH -->|"invalida caché"| CF
```

## Qué hace cada pieza

| Pieza            | Función                                                 | Viene de nuestro código                   |
| ---------------- | ------------------------------------------------------- | ----------------------------------------- |
| Route 53         | Nombre del sitio (dominio)                              | Pendiente: elegir dominio                 |
| ACM              | Certificado HTTPS (para CloudFront va en `us-east-1`)   | -                                         |
| CloudFront + WAF | Entrega rápida, HTTPS y filtro de ataques               | Reglas de caché de `docs/arquitectura.md` |
| S3               | Guarda `dist/shell` y `dist/mfe-empresa` (privado, OAC) | `npm run build`                           |
| API Gateway      | Entrada de `/api/*`                                     | Rutas de `server/server.js`               |
| Lambda           | Corre la API Express                                    | `server/` con un adaptador (ver abajo)    |
| DynamoDB         | Reemplaza `data/clientes.json`                          | `RepositorioClientes` (sprint 03)         |
| Secrets Manager  | Claves y configuración                                  | -                                         |
| CloudWatch       | Logs y alarmas                                          | `/health`                                 |
| GitHub Actions   | Compila, prueba y despliega con rol OIDC (sin claves)   | `.github/workflows/ci.yml`                |

## Ambientes

| Ambiente | Cuenta o prefijo  | Datos           | Se despliega desde      |
| -------- | ----------------- | --------------- | ----------------------- |
| `dev`    | `clientes-dev-*`  | Datos de prueba | `sprint/NN` (a mano)    |
| `prod`   | `clientes-prod-*` | Datos reales    | `main` (con aprobación) |

## Qué hay que cambiar en el código

1. `RepositorioClientes` pasa de JSON a DynamoDB (mismos métodos, otra clase). Tabla `clientes`, clave `id`.
2. El ranking se calcula al leer (hoy en memoria). Con Lambda no hay memoria compartida: guardar el `ranking` en la tabla o calcularlo en cada llamada. Ver `TODO.md`.
3. Envolver Express con un adaptador de Lambda (por ejemplo `serverless-http`). El sitio estático ya no lo sirve Express.
4. El shell carga el microfrontend desde `/mfe/main.js`: CloudFront debe enrutar `/mfe/*` a S3.

## Alternativa

| Opción                           | Ventaja                  | Costo                                |
| -------------------------------- | ------------------------ | ------------------------------------ |
| A. Lambda + API Gateway (arriba) | Paga solo lo que se usa  | Casi cero con poco tráfico           |
| B. ECS Fargate + ALB             | El código casi no cambia | El ALB cuesta aunque no haya tráfico |

Se recomienda A por el límite de gasto del proyecto.

## Antes de desplegar

- Confirmar que cada servicio existe en `mx-central-1` (la región es nueva y no tiene todos). Tabla oficial: [Region Table](https://aws.amazon.com/about-aws/global-infrastructure/regional-product-services/).
- CloudFront, Route 53 y WAF de CloudFront son globales. Sus datos no viven solo en Querétaro.
- Poner un presupuesto de AWS con alerta antes de crear recursos.
