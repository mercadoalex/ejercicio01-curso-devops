# Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> S[Shell Angular]
  S -->|carga bajo demanda| M["mfe-empresa (Angular Elements)"]
  M -- empresaChange --> S
  S -->|HTTP /api| A[API Express]
  A --> R[RepositorioClientes]
  R --> J[(data/clientes.json)]
```

## Componentes

| Componente    | Ruta                    | Responsabilidad                                      |
| ------------- | ----------------------- | ---------------------------------------------------- |
| Shell         | `projects/shell`        | Lista, búsqueda, paginación y formulario de clientes |
| Microfrontend | `projects/mfe-empresa`  | Elegir la empresa del cliente                        |
| API           | `server/server.js`      | Rutas REST, validación y servir el sitio compilado   |
| Repositorio   | `server/repositorio.js` | Datos en memoria y escritura en el JSON              |

## Decisiones

| Decisión                               | Motivo                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Angular Elements para el microfrontend | Se integra con una etiqueta HTML; no necesita Module Federation          |
| Microfrontend sin zone.js              | El shell ya trae su zone.js; dos zonas chocan                            |
| JSON como almacén temporal             | Simple para el curso. El repositorio aísla el cambio a una base de datos |
| Escritura atómica en cola              | Evita archivos dañados y escrituras que se pisan                         |
| Paginación y búsqueda en el servidor   | La lista puede crecer sin recargar el navegador                          |

## Caché

- Archivos del shell con hash: `max-age` de 1 año.
- `index.html`: `no-cache`.
- `/mfe/*` (sin hash): 5 minutos.
