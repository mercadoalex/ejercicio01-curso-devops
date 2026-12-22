# Documentación técnica

| Documento                                        | Contenido                                            |
| ------------------------------------------------ | ---------------------------------------------------- |
| [arquitectura.md](arquitectura.md)               | Componentes, flujo de datos y decisiones             |
| [api.md](api.md)                                 | Endpoints de la API REST                             |
| [microfrontend.md](microfrontend.md)             | Contrato de `<mfe-empresa>` y cómo se carga          |
| [../terraform/README.md](../terraform/README.md) | Infraestructura como código (S3, VPC, IAM)           |
| [desarrollo.md](desarrollo.md)                   | Cómo correr, probar y compilar                       |
| [flujo-ramas.md](flujo-ramas.md)                 | Ramas por sprint y por feature, protección de `main` |
| [CHANGELOG.md](CHANGELOG.md)                     | Historial de cambios                                 |

Regla: cada vez que se fusiona un PR a `main`, se actualiza esta carpeta y el `CHANGELOG.md`.
