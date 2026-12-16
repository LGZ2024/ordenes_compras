# Diseño — Cotizaciones

**Fecha:** 2026-12-10
**Estado:** aprobado en conversación (recomendaciones confirmadas con "ok procede"); pendiente confirmación del par doc+plan
**Spec base:** `2026-12-09-solicitudes-design.md` (convenciones) + schema `ordenes_compras.sql`

## Intención y por qué

Segundo paso de la cadena de compras: capturar cotizaciones de proveedores contra una solicitud aprobada, compararlas y seleccionar la ganadora — desbloqueando el camino a órdenes de compra.

## Alcance (3 tablas, schema exacto)

| Tabla                            | Notas clave del schema                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cotizaciones`                   | Versionado (`numero_version`, self-FK `cotizacion_anterior_id`), estados `borrador/recibida/seleccionada/rechazada`, **columna generada** `cotizacion_seleccionada_solicitud` + UNIQUE (**una sola seleccionada por solicitud, enforced por DB**), CHECKs de totales (`total = subtotal+impuestos−retenciones`), moneda (MXN→tipo_cambio=1), CHECKs de versión |
| `conceptos_cotizacion`           | `concepto_solicitud_id` (cita renglón de la solicitud), CHECK `total = ROUND(cantidad×precio+impuestos−retenciones,4)`                                                                                                                                                                                                                                         |
| `conceptos_cotizacion_impuestos` | tasa/cuota/exento con matemática estricta (`importe` derivado)                                                                                                                                                                                                                                                                                                 |

**Fuera de alcance:** versionado de cotizaciones (re-cotización), adjuntos (`cotizacion_documentos`), adopción de triggers (política ledgerada), `numero_cotizacion` escaneado/físico.

## Decisiones (aprobadas)

| Decisión                            | Elección                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quién crea                          | El **comprador captura** la cotización (número, vigencia, precios, impuestos)                                                                                                                                                                                                                                                      |
| Permisos                            | `cotizaciones:gestionar` (CRUD+ver) + `cotizaciones:seleccionar` (seleccionar/rechazar) → admin =**15**                                                                                                                                                                                                                            |
| Totales                             | **El servidor deriva** subtotal/impuestos/retenciones/total de renglones+impuestos al guardar (cliente nunca envía totales) → CHECKs imposibles de violar                                                                                                                                                                          |
| Impuestos                           | El servidor calcula `importe`: tasa=`base×tasa/100`, cuota=fija, exento=0; valida `tasa_cuota` según `tipo_factor`                                                                                                                                                                                                                 |
| Flujo de solicitud                  | Primera cotización creada → solicitud `en_cotizacion`; **seleccionar** → cotización anterior `seleccionada` pasa a `rechazada` (libera UNIQUE) y solicitud → `proveedor_seleccionado`; **rechazar** → `rechazada`                                                                                                                  |
| Permisos de solicitud para el modal | `GET /api/solicitudes/opciones` (estado `aprobada`/`en_cotizacion`, empresas asignadas, **incluye sus renglones** para citarlos) con `requireAnyPermission(['cotizaciones:gestionar','solicitudes:gestionar'])`                                                                                                                    |
| Proveedor para el modal             | `GET /api/proveedores/opciones` con `requireAnyPermission(['cotizaciones:gestionar','proveedores:gestionar'])`                                                                                                                                                                                                                     |
| Renglones de cotización             | Array en create/update (patrón solicitudes): `concepto_solicitud_id` opcional (citado), cantidad, precio, impuestos[] — total calculado server-side                                                                                                                                                                                |
| Historial                           | Escrituras app-side en `historial_estados` (`entidad='cotizacion'`) al crear y en transiciones de estado (consistente con solicitudes)                                                                                                                                                                                             |
| Borrado                             | `DELETE` solo en `borrador` (409 otherwise), paranoid soft-delete                                                                                                                                                                                                                                                                  |
| Vista                               | `/app/cotizaciones` en la sección **Compras** existente (icono `fa-exchange`, FA4.7 ✓): lista con filtros (estado/solicitud/search), modal de creación (select solicitud→muestra renglones, select proveedor, datos, grill renglones+impuestos), detalle con botones **Seleccionar/Rechazar** (permiso `cotizaciones:seleccionar`) |
| Triggers                            | App-side (política ledgerada)                                                                                                                                                                                                                                                                                                      |
| Módulo                              | `src/modules/compras` (junto a solicitudes — dominio OC en un solo lugar)                                                                                                                                                                                                                                                          |

## Non-goals

- Versionado/re-cotización; adjuntos; adopción de triggers; UI de proveedores; notificaciones; comparación visual lado-a-lado (v1: lista + detalle).

## Constraints

- Convenciones del proyecto: TDD, `CustomError`/`toConflict`, `empresaScope`/`assertEmpresaAsignada` vía solicitud→empresa, `apiFetch`, design B, `CACHE_NAME` bump, `RUN_DB_TESTS=1`, globs explícitos, nunca PowerShell para texto, pins existentes intactos.
- Zod `.nullable()`; sin `;`; lint/format.

## Criterios de aceptación

1. `db:migrate` crea3 tablas (columna generada + UNIQUE de selección, CHECKs, FKs) — idempotente con pins; **DB rechaza segunda seleccionada** (pin de integración).
2. `db:seed` → admin con**15** permisos (pins actualizados en2 tests).
3. API: CRUD con permisos correctos; totales/impuestos derivados server-side (crear con totales "malos" del cliente → response lleva los correctos); seleccionar solo con `cotizaciones:seleccionar`, rechaza anteriores, mueve solicitud; rechazar en estado válido; guards de estado →409; scope por empresa de la solicitud →403.
4. Vista en sección Compras con modal funcional (solicitud+proveedor+renglones+impuestos), botones de decisión condicionados por permiso.
5. Suite completa verde, lint/format, ningún pin roto.

## Qué queda al builder

- Distribución de columnas/labels en la UI.
- Detalle de UX del grill de renglones/impuestos.
- Orden de tasks (plan).
