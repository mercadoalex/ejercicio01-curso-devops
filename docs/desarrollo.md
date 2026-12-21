# Desarrollo

Requisito: Node 22.

| Tarea                          | Comando                             |
| ------------------------------ | ----------------------------------- |
| Instalar                       | `npm install`                       |
| Compilar shell y microfrontend | `npm run build`                     |
| Arrancar                       | `npm start` (http://127.0.0.1:3000) |
| Pruebas                        | `npm test`                          |
| Lint                           | `npm run lint`                      |

## CI

`.github/workflows/ci.yml` corre formato, lint, pruebas y compilación. Solo corre en pull requests y a mano, se salta borradores (corre también con cambios solo de `.md`, porque `main` exige el check), cancela la corrida anterior y tiene un límite de 12 minutos.

Apagarlo: `gh variable set CI_ENABLED --body false`.
