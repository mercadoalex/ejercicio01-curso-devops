# Desarrollo

Requisito: Node 22.

| Tarea                          | Comando                                                         |
| ------------------------------ | --------------------------------------------------------------- |
| Instalar                       | `npm install`                                                   |
| Compilar shell y microfrontend | `npm run build`                                                 |
| Arrancar                       | `npm start` (http://127.0.0.1:3000)                             |
| Pruebas de la API              | `npm test`                                                      |
| Pruebas e2e (Playwright)       | `npx playwright install chromium` una vez, y `npm run test:e2e` |
| Lint                           | `npm run lint`                                                  |

## Pruebas e2e

`e2e/nuevo-cliente.spec.js` da de alta un cliente por el formulario:

1. Clic en **Nuevo cliente**.
2. Llena nombre, apellido y correo con datos dummy únicos.
3. Desempeño `50`, rol `Operador`, empresa `Servicios Delta` (campo del microfrontend).
4. Clic en **Guardar**. Espera `201` de la API.
5. Busca el cliente en la lista y revisa empresa y rol.
6. Al final borra el cliente de prueba.

En local, `npm run test:e2e` arranca Express con una copia de los datos (`test-results/e2e-clientes.json`). Antes corre `npm run build`.

Contra otro sitio: `E2E_BASE_URL=http://... npm run test:e2e`.

## CI

`.github/workflows/ci.yml` corre formato, lint, pruebas y compilación. Solo corre en pull requests y a mano, se salta borradores (corre también con cambios solo de `.md`, porque `main` exige el check), cancela la corrida anterior y tiene un límite de 12 minutos.

Apagarlo: `gh variable set CI_ENABLED --body false`.

## Despliegue a dev (Ohio)

`.github/workflows/deploy-dev.yml` corre al fusionar a `sprint/**`. Tiene tres jobs en orden:

| Job         | Qué hace                                                          |
| ----------- | ----------------------------------------------------------------- |
| `pruebas`   | Formato, lint, pruebas de la API y compilación (`ci.yml`)         |
| `desplegar` | Terraform crea sitio, datos y API en `us-east-2`                  |
| `e2e`       | Playwright prueba el alta de un cliente en el sitio ya desplegado |

Si `e2e` falla, el reporte queda como artefacto `playwright-report` (3 días). Pasos de puesta en marcha: [terraform/README.md](../terraform/README.md).
