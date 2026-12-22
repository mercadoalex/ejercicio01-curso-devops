# TODO

## Sprint 03: lógica real del ranking

Hoy (sprint 02, ambiente `dev`) el ranking usa **un solo número**: el campo `desempeno` (0 a 100), con datos de prueba aleatorios. Cada cliente recibe una posición única, de 1 (mejor) a N (peor).

### Lo que ya hace

1. Ordena por `desempeno` de mayor a menor.
2. Si hay empate, ordena por apellido y luego por nombre.
3. Cada cliente recibe `ranking` (1 a N), calculado en el servidor (`server/repositorio.js`, método `ranking()`).
4. `GET /api/ranking?n=5` devuelve los `n` mejores y los `n` peores.
5. El cálculo se guarda en memoria y se borra cuando cambian los datos.

### Lo que falta definir

| #   | Pendiente                  | Propuesta                                                                                                   |
| --- | -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1   | De dónde sale el desempeño | Calcularlo a partir de métricas reales, no capturarlo a mano                                                |
| 2   | Qué métricas cuentan       | Por ejemplo: compras del periodo, pagos a tiempo, tickets abiertos, antigüedad                              |
| 3   | Peso de cada métrica       | `puntaje = 0.4 * compras + 0.3 * pagos + 0.2 * soporte + 0.1 * antigüedad`, cada una normalizada de 0 a 100 |
| 4   | Normalización              | Escala mínimo-máximo dentro del periodo                                                                     |
| 5   | Periodo                    | Mes, trimestre o año. Guardar historial para ver la tendencia                                               |
| 6   | Empates                    | Hoy: apellido y nombre. Decidir si debe ganar el más antiguo o el de mayor compra                           |
| 7   | Clientes sin datos         | Hoy valen 0. Decidir si salen del ranking o van al final                                                    |
| 8   | Ranking por empresa        | Posición dentro de cada empresa, además de la global                                                        |
| 9   | Cálculo programado         | Recalcular una vez al día en lugar de en cada cambio                                                        |
| 10  | Almacén                    | Mover el cálculo a la base de datos (DynamoDB) cuando se quite el JSON                                      |

### Pruebas por agregar

- Pesos que no suman 100%.
- Métricas faltantes.
- Empates de tres o más clientes.
- Lista vacía y lista con un solo cliente.

### Ambientes

- `dev`: datos de prueba aleatorios en `data/clientes.json`.
- `prod`: NO usar los datos de prueba. Cargar datos reales antes de publicar.
