# API REST

Base local: `http://127.0.0.1:3000`

Base en AWS `dev`: la Function URL de la Lambda (salida `url_api` de Terraform y resumen de la corrida "Deploy dev"). El sitio la lee de `config.json`.

| Método | Ruta                               | Descripción                                                         | Respuesta                     |
| ------ | ---------------------------------- | ------------------------------------------------------------------- | ----------------------------- |
| GET    | `/api/clientes?q=&page=1&limit=20` | Lista con búsqueda y paginación (límite máximo 100)                 | `{items, total, page, limit}` |
| GET    | `/api/clientes/:id`                | Un cliente                                                          | 200 o 404                     |
| POST   | `/api/clientes`                    | Crear                                                               | 201, o 400 con `{errores}`    |
| PUT    | `/api/clientes/:id`                | Reemplazar                                                          | 200, 400 o 404                |
| DELETE | `/api/clientes/:id`                | Borrar                                                              | 204 o 404                     |
| GET    | `/api/ranking?n=5`                 | Los `n` mejores y los `n` peores clientes por desempeño (máximo 20) | `{total, mejores, peores}`    |
| GET    | `/api/empresas`                    | Empresas únicas, en orden                                           | lista de textos               |
| GET    | `/health`                          | Estado                                                              | `{status: "ok"}`              |

## Cliente

| Campo                                        | Obligatorio  | Regla                                                                           |
| -------------------------------------------- | ------------ | ------------------------------------------------------------------------------- |
| `id`                                         | no           | Lo genera el servidor (UUID)                                                    |
| `nombre`, `apellido`                         | sí           | Texto                                                                           |
| `correo`                                     | sí           | Formato de correo                                                               |
| `rol`                                        | sí           | `Administrador`, `Operador` o `Consulta`                                        |
| `direccion`, `telefono`, `puesto`, `empresa` | no           | Texto                                                                           |
| `desempeno`                                  | no           | Número de 0 a 100. Si falta vale 0                                              |
| `ranking`                                    | solo lectura | Posición calculada por el servidor (1 = mejor). Desempata por apellido y nombre |
