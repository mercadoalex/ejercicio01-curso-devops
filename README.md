# Ejercicio 01: CRUD de clientes (Angular + Bootstrap)

Sitio responsivo para administrar clientes, con estilo verde inspirado en sivale.mx.

- **shell** (`projects/shell`): app Angular con la lista y el formulario (crear, editar, eliminar, buscar).
- **mfe-empresa** (`projects/mfe-empresa`): microfrontend Angular (Angular Elements, sin zone.js) con la etiqueta `<mfe-empresa>`. Asigna la empresa del cliente. El shell lo carga bajo demanda desde `/mfe/main.js`.
- **server** (`server/server.js`): API Express. Guarda los clientes en `data/clientes.json` (temporal).

Campos: nombre, apellido, correo, dirección, teléfono, puesto, rol y empresa.

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> S[Shell Angular]
  S -->|carga bajo demanda| M["mfe-empresa (Angular Elements)"]
  M -- empresaChange --> S
  S -->|HTTP /api| A[API Express]
  A --> R[RepositorioClientes]
  R --> J[(data/clientes.json)]
```

Documentación técnica completa en [docs/](docs/README.md). Entrega en AWS: [arquitectura-aws.md](docs/arquitectura-aws.md).

## Correr

```
npm install
npm run build
npm start
```

Abre http://127.0.0.1:3000

## Probar la API

```
npm test
```

La API pagina y busca: `GET /api/clientes?q=texto&page=1&limit=10`. Las pruebas usan `node --test`. El CI (`.github/workflows/ci.yml`) corre solo en pull requests y a mano; apágalo con `gh variable set CI_ENABLED --body false`.

## Contrato del microfrontend

| Parte    | Nombre          | Tipo                            |
| -------- | --------------- | ------------------------------- |
| Atributo | `empresa`       | texto                           |
| Atributo | `empresas`      | lista JSON de sugerencias       |
| Evento   | `empresaChange` | `detail` = nombre de la empresa |

## Pendiente

Cambiar el JSON por una base de datos. El servicio `ClientesService` ya aísla la API.
