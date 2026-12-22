# Historial de cambios

## Sprint 01

- CRUD de clientes con Angular y Bootstrap.
- Microfrontend `mfe-empresa` (Angular Elements).
- API Express con datos en memoria, escritura atómica, paginación y búsqueda.
- Pruebas con `node --test` y lint con ESLint.
- CI en GitHub Actions con guardas de costo.
- Documentación técnica en `docs/`, plantilla de PR y flujo de ramas.

## Sprint 02

- Prettier (`npm run format`) y revisión de formato en CI.
- Reglas estrictas de TypeScript en ESLint.
- Carpeta `terraform/` con módulos de S3 sitio web público, VPC con subred pública y rol IAM OIDC, para `dev` y `prod`.
- Pipeline `deploy-dev.yml`: tras las pruebas, Terraform despliega el sitio estático en Ohio (`us-east-2`), ambiente `dev`.
- Terraform de `dev` dividido en `identity` (a mano) y `app` (pipeline), con estado remoto en S3.
- Ranking de clientes por desempeño: posición para cada cliente, `GET /api/ranking` y pantalla con los 5 mejores y los 5 peores.
- 32 clientes de prueba aleatorios en `data/clientes.json` (ambiente `dev`).
- `TODO.md` con la lógica del ranking para el sprint 03.
- El pipeline `deploy-dev.yml` usa la variable `ENV` de GitHub para saber el ambiente (carpeta, estado y variable `ambiente` de Terraform).
- El pipeline usa la variable `REGION` de GitHub para la región de AWS y de Terraform (dev = `us-east-2`).
- El rol OIDC acepta el formato inmutable del claim `sub` de GitHub (arregla `Not authorized to perform sts:AssumeRoleWithWebIdentity`).
- API en AWS (opción A): Lambda Node 22 con Function URL, datos en `clientes.json` dentro de un bucket S3 privado con versiones.
- Infraestructura 100% declarativa: Terraform sube también el sitio (`dist`), `config.json` con la URL de la API y los datos iniciales. Se quitan los `aws s3 sync` del pipeline.
- La API guarda en un "almacén" intercambiable (`server/almacenes.js`): archivo local o S3.
- Angular lee `config.json` al arrancar y antepone la URL de la API a `/api/...`.
- Nuevos módulos: `site-content`, `s3-data`, `lambda-api`, `iam-lambda-api`. La pila `app` usa el provider AWS v6.
- Permiso de la Function URL con otro `statement_id`: AWS ya crea `FunctionURLAllowInvokeAction` solo y chocaba (409).
- Tercer job `e2e` en `deploy-dev.yml`: Playwright da de alta un cliente por el formulario en el sitio de dev y luego lo borra.
- Arreglo: la Lambda no leía el cuerpo de POST y PUT (`serverless-http` 3.2 con Express 5). Sube a `serverless-http` 4.0. Lo detectó la prueba e2e.
