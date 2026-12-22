# Flujo de ramas

```mermaid
gitGraph
  commit id: "main"
  branch sprint/01
  checkout sprint/01
  branch feature/s01-docs
  commit id: "trabajo"
  checkout sprint/01
  merge feature/s01-docs
  checkout main
  merge sprint/01 tag: "fin del sprint"
```

| Rama    | Nombre                    | Sale de     | Se fusiona a                  |
| ------- | ------------------------- | ----------- | ----------------------------- |
| Sprint  | `sprint/NN`               | `main`      | `main`, al terminar el sprint |
| Feature | `feature/sNN-descripcion` | `sprint/NN` | `sprint/NN`                   |

## Reglas de `main`

- Solo cambia por pull request.
- Debe pasar el check `build-test`.
- Sin force push y sin borrar la rama.
- Al fusionar a `main`: actualizar `docs/`, el diagrama del `README.md` y `CHANGELOG.md`.

## Ejemplo

```
git checkout sprint/01 && git pull
git checkout -b feature/s01-dockerfile
```
