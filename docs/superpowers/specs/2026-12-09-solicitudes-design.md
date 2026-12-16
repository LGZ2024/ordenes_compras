# Diseño — Solicitudes de compra (MVP)

**Fecha:** 2026-12-09
**Estado:** aprobado en conversación (recomendaciones del brainstorming confirmadas con "ok procede"); pendiente confirmación del par doc+plan
**Spec base:** `2026-12-09-catalogs-design.md` (convenciones) + schema `ordenes_compras.sql`

## Intención y por qué

Primer módulo transaccional de la cadena de compras: los empleados solicitan material/servicio y un aprobador decide. Es la piedra angular que desbloquea cotizaciones y órdenes futuras.

## Alcance (MVP aprobado)

**Tablas (3):** `solicitudes_compra`, `conceptos_solicitud`, `solicitud_aprobaciones` — migración con schema exacto (paranoid+auditoría, `uq_solicitudes_folio`, FKs compuestos `(solicitante_id, empresa_id)`→usuario_empresas y `(empresa_id, centro_costo_id)`→centros_costos, CHECKs de conceptos, `historial_estados` NO se migra aquí? — **NO**: `historial_estados` es parte de este MVP (la bitácora de estados) → **4 tablas**.

**Fuera de alcance:** `solicitud_documentos`/`documentos` (adjuntos — siguiente incremento), transiciones `en_cotizacion`→`completada` (las hará el módulo de cotizaciones), multi-nivel real de aprobaciones, UI de administración de flujos.

## Decisiones (aprobadas)

| Decisión       | Elección                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Ciclo propio   | crear/editar (solo en `pendiente_revision`) → enviar implícito al crear (`pendiente_revision`) → **aprobar** (`aprobada` + `autorizado_por`/`fecha_autorizacion`) o **rechazar** (`rechazada` + `motivo_rechazo` obligatorio); soft-delete (paranoid) solo en `pendiente_revision`; el resto de estados quedan para futuros módulos                                                                                                                                      |
| Aprobación     | **1 nivel**: fila `solicitud_aprobaciones` con `nivel=1` al aprobar/rechazar (tabla lista para multi-nivel sin migración)                                                                                                                                                                                                                                                                                                                                                |
| Permisos       | `solicitudes:gestionar` (crear/editar/ver/listar/borrar) y `solicitudes:aprobar` (aprobar/rechazar/ver pendientes) — admin recibe ambos en seeder                                                                                                                                                                                                                                                                                                                        |
| Folio          | `SOL-{año}-{secuencia4}` server-side en create (transacción para evitar carreras; `uq_solicitudes_folio` como red de seguridad →409)                                                                                                                                                                                                                                                                                                                                     |
| Empresa/centro | Selector de empresa (asignadas vía `empresaScope`) → `centro_costo_id` de ESA empresa (validación FK compuesto + `assertEmpresaAsignada`); **solicitante = usuario actual**                                                                                                                                                                                                                                                                                              |
| Renglones      | Grill de `conceptos_solicitud` con **vínculo obligatorio**: `tipo_concepto` enum (`producto`/`servicio`) + `producto_id` O `servicio_id` (exigido por el CHECK `chk_concepto_solicitud_catalogo` del schema — un renglón "texto libre" lo viola), más descripción, cantidad, unidad opcional, precio estimado opcional. Selects de referencia desde `/api/productos/opciones` y `/api/servicios/opciones` (guards ampliados con `solicitudes:gestionar` como consumidor) |
| Historial      | Insert en `historial_estados` (`entidad='solicitud'`) en cada transición de estado (crear→pendiente_revision, aprobar, rechazar)                                                                                                                                                                                                                                                                                                                                         |
| Vista          | `/app/solicitudes` + **nueva sección de menú "Compras"** en sidebar (icono `fa-shopping-cart`, verificado en FA4.7); dialog de solicitud con grill de renglones; lista con filtros estado/empresa + búsqueda folio                                                                                                                                                                                                                                                       |
| Estados en UI  | Select de estado en detalle; botones **Aprobar** (con permiso `solicitudes:aprobar`) y **Rechazar** (pide motivo) solo cuando `estado='pendiente_revision'`                                                                                                                                                                                                                                                                                                              |

## Non-goals

- Adjuntos/documentos; asignación de aprobadores por nivel (config); estados post-cotización; notificaciones; exportación.

## Constraints

- Convenciones del proyecto: TDD, `CustomError` (Conflict/Validation/NotFound/Forbidden), `toConflict`, `parseListQuery`, `apiFetch` en vistas, tokens/design B, `CACHE_NAME` bump, `RUN_DB_TESTS=1`, globs explícitos para JS nuevo, nunca PowerShell en texto.
- Zod con `.nullable()`, sin `;`, lint/format.

## Criterios de aceptación

1. `db:migrate` crea4 tablas (FKs compuestos, paranoid, CHECKs) — idempotente con pins.
2. CRUD de solicitudes con renglones: create valida empresa asignada + centro de esa empresa (403/400), folio auto-único, duplicado →409; edit solo en `pendiente_revision` (409 en otro estado); renglones ≥1 (400).
3. Aprobar/rechazar exigen `solicitudes:aprobar` (403 sin él); rechazo exige `motivo_rechazo` (400); ambas transiciones escriben `solicitud_aprobaciones(nivel=1)` e `historial_estados`.
4. Sidebar con sección "Compras" (guard por permisos como las demás); vista lista filtra por empresa asignada; vista detalle muestra renglones/historial/botones según estado+permiso.
5. Suite completa verde, lint/format, ningún pin existente roto.

## Qué queda al builder

- Distribución de columnas/labels en vistas.
- Detalle de transiciones permitidas en UI (futuros estados se bloquean con mensaje).
- Orden de tasks (plan).
