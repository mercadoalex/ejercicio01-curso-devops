# Microfrontend `mfe-empresa`

Etiqueta: `<mfe-empresa>`.

| Parte    | Nombre          | Detalle                         |
| -------- | --------------- | ------------------------------- |
| Atributo | `empresa`       | Empresa actual                  |
| Atributo | `empresas`      | Lista JSON de sugerencias       |
| Evento   | `empresaChange` | `detail` = nombre de la empresa |

## Carga

1. El formulario del shell llama a `MfeLoaderService.cargar()`.
2. El servicio agrega `<script type="module" src="/mfe/main.js">` una sola vez.
3. Al registrarse la etiqueta, el formulario la muestra.
4. Si falla la carga, el formulario muestra un campo de texto normal.

## Compilar solo el microfrontend

`npx ng build mfe-empresa` (salida en `dist/mfe-empresa`, sin hash en los nombres).
