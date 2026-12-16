# Diseño — Presupuestos (asignación + reserva)

**Fecha:** 2026-12-10
**Estado:** aprobado en conversación (enfoque B elegido con "si porcede"); pendiente confirmación del par doc+plan
**Spec base:** `2026-12-09-solicitudes-design.md` + `2026-12-10-cotizaciones-design.md` (convenciones) + schema `ordenes_compras.sql`

## Intención y por qué

Control presupuestal de la cadena: asignar montos por centro de costo y periodo, y **reservar automáticamente al aprobar una solicitud** — sin esto, el módulo de órdenes no puede comprometer presupuesto y la cadena queda sin freno financiero.

## Alcance (3 tablas + 2 columnas, schema exacto)

| Tabla / columna               | Notas clave del schema                                                                                                                                                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `presupuestos_centro_costo`   | UNIQUE (empresa, centro, año, mes); `mes=0` = anual; contadores `asignado/reservado/comprometido/real`; inmutables empresa/centro/periodo; CHECK `asignado ≥ reservado+comprometido+real`; no desactivar con contadores >0                                        |
| `movimientos_presupuesto`     | Ledger de6 tipos (`reservado`, `liberacion_reserva`, `reserva_a_compromiso`, `comprometido`, `liberacion_compromiso`, `comprometido_a_real`); FK `orden_compra_id` nullable; `entidad`+`entidad_id`; inmutables (sin update/delete); `monto > 0`                  |
| `distribuciones_centro_costo` | Reparto de `conceptos_solicitud` entre centros (`porcentaje` 0–100); UNIQUE (concepto, centro); editable **solo** mientras solicitud `pendiente_revision`; centro debe pertenecer a la empresa de la solicitud y estar activo; `ON DELETE CASCADE` desde concepto |
| `conceptos_solicitud` +2 col  | `moneda_estimacion` char(3) DEFAULT 'MXN' (FK monedas) + `tipo_cambio_mxn_estimado` decimal(18,8) DEFAULT 1 + CHECK (`tc > 0` y si moneda=MXN entonces tc=1)                                                                                                      |

**Backfill en la misma migración:** para cada `conceptos_solicitud` existente sin distribuciones → insertar fila **100% → `solicitud.centro_costo`** (idempotente: solo conceptos sin filas). Sin esto, toda solicitud `pendiente_revision` legada quedaría in-aprobable (suma=0).

**Contadores (replican `trg_movimiento_presupuesto_bi` app-side):**

| tipo                    | Efecto                           | Guard (si falla → error)                                                         |
| ----------------------- | -------------------------------- | -------------------------------------------------------------------------------- |
| `reservado`             | reservado += monto               | activo ∧ disponible ≥ monto → "El movimiento excede el presupuesto disponible"   |
| `liberacion_reserva`    | reservado −= monto               | reservado ≥ monto                                                                |
| `reserva_a_compromiso`  | reservado −=, comprometido +=    | reservado ≥ monto                                                                |
| `comprometido`          | comprometido += monto            | activo ∧ disponible ≥ monto                                                      |
| `liberacion_compromiso` | comprometido −= monto            | comprometido ≥ monto                                                             |
| `comprometido_a_real`   | comprometido −= (piso0), real += | comprometido ≥ monto ∧ disponible ≥ monto−comprometido (forma exacta del schema) |

`disponible = asignado − reservado − comprometido − real`.

**Reserva al aprobar solicitud** (replica `trg_solicitudes_*_au`):

- Monto por concepto = `Σ(cantidad × precio_estimado × tipo_cambio_mxn_estimado × porcentaje/100)` sobre sus distribuciones.
- Presupuesto destino: mensual (`anio`=año de `fecha_requerida||fecha_solicitud`, `mes`=MONTH(...)) → si no existe, **anual** (`mes=0`), `activo=true`, misma empresa.
- Sin presupuesto destino → **la reserva se salta en silencio** (comportamiento del schema: JOIN vacío no inserta).
- Sin presupuesto disponible / excede → la **aprobación completa falla** (transacción rollback, mensaje del schema).

**Fuera de alcance:** `comprometido`/`real` (llegan con órdenes/recepciones/facturas — ledgerado), adopción de triggers, UI de movimientos editables, multi-aprobador real (ya existe `solicitud_aprobaciones` nivel 1, sin cambios).

## Approaches considerados

|                              | Alcance                                                                             | Trade-off                                                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **A) standalone**            | Tablas + CRUD asignaciones + vista saldos/movimientos                               | Entrega rápido pero **sin consumo**: hoja de cálculo cara, la cadena no queda protegida                                            |
| **B) A + reserva (elegido)** | A + `distribuciones` con UI en solicitud + columnas tipo_cambio + hook en `aprobar` | Control real desde ya; toca solicitudes (distribuciones editables solo en pendiente); compromiso/real quedan para órdenes/facturas |
| **C) órdenes primero**       | presupuestos como sub-producto de órdenes                                           | Desordena la cadena; retrasa el freno financiero; órdenes necesitan estas tablas igual                                             |

## Decisiones (aprobadas)

| Decisión                                | Elección                                                                                                                                                                                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enfoque                                 | **B** (asignación + reserva en aprobación)                                                                                                                                                                                                                                      |
| Contadores/ledger                       | **`registrarMovimiento()` app-side** en un solo punto de entrada (transacción), réplica exacta de guards/mensajes del trigger; sin triggers (política ledgerada)                                                                                                                |
| Hook de reserva                         | En `decidir()` de solicitudes, después de `save` cuando `nuevoEstado='aprobada'`, **misma transacción** → si excede presupuesto, la aprobación hace rollback con "El movimiento excede el presupuesto disponible"                                                               |
| Precio estimado obligatorio             | Réplica del schema (`trg_solicitud_aprobacion_bu`): aprobar con algún concepto sin `precio_estimado` → error "Todos los conceptos requieren precio estimado para validar presupuesto" →400; fixture de aprobación existente en `solicitudesHttp.test.js` gana `precio_estimado` |
| Cambio de centro en solicitud pendiente | Si `updateSolicitud` cambia `centro_costo_id`: **remapear solo el default exacto** (1 fila, 100%, centro viejo) → nuevo centro; repartos custom se conservan (usuario rehace PUT). Defaults siempre quedan apuntando al centro vigente tras cualquier update                    |
| Distribución default                    | Al crear `conceptos_solicitud` sin reparto: **auto-crear100% → `solicitud.centro_costo`** (el JOIN interno del schema descartaría el concepto en silencio; default mantiene la cadena usable); editable después mientras `pendiente_revision`                                   |
| Suma del reparto                        | **App-side exige suma = 100% por concepto al aprobar** (el schema no lo valida; sin esto se reservaría de más/ menos en silencio) — llamada nuestra, documentada                                                                                                                |
| Sin presupuesto destino                 | Reserva se salta (paridad con schema), aprobación OK                                                                                                                                                                                                                            |
| API distribuciones                      | `PUT /api/solicitudes/:id/distribuciones` — replace-all atómico, solo en `pendiente_revision`, reemplaza el reparto de todos los renglones de esa solicitud                                                                                                                     |
| API presupuestos                        | `GET /api/presupuestos` (lista+filtros empresa/año, con `disponible` derivado), `GET /:id`, `POST`, `PATCH` (solo `monto_asignado`/`activo` — periodo inmutable), `DELETE` (409 si tiene movimientos), `GET /:id/movimientos` (ledger ordenado desc)                            |
| Permisos                                | `presupuestos:gestionar` (CRUD+ver) → admin =**16**; la reserva no exige permiso nuevo (va dentro de `solicitudes:aprobar`)                                                                                                                                                     |
| Vista                                   | `/app/presupuestos`, sección **Compras** (3ra entrada, icono `fa-balance-scale` — verificar FA4.7), tabla con contadores+`disponible`, dialog crear/editar (empresa→centro, año, mes con "Anual"=0, monto, activo), dialog de movimientos por presupuesto                       |
| UI distribuciones                       | En el dialog de solicitud (modo pendiente): por renglón, editor compacto de reparto (centro + % + agregar/quitar); default ya cargado100% al centro de la solicitud                                                                                                             |
| Zod conceptos                           | `moneda_estimacion` (default MXN) + `tipo_cambio_mxn_estimado` (default1; si moneda≠MXN → tc>0 requerido; si MXN → tc=1 forzado)                                                                                                                                                |
| Módulo                                  | `src/modules/compras` (dominio OC junto) — servicio `presupuestos.service.js` + distribuciones dentro de `solicitudes.service.js`                                                                                                                                               |
| Triggers del schema de distribuciones   | Réplica app-side: solo editable en `pendiente_revision`, centro de la empresa y activo (guards en el PUT)                                                                                                                                                                       |

## Non-goals

- Movimientos `comprometido`/`real`/liberaciones (órdenes/facturas); edición/borrado de movimientos; triggers; reportes/gráficas de presupuesto; multi-moneda de asignación (asignación siempre MXN — `monto_asignado` sin columna de moneda en schema); importación masiva de presupuestos; notificaciones de desvío.

## Constraints

- Convenciones: TDD, `empresaScope`/`assertEmpresaAsignada`, `apiFetch`, `requirePermission`, design B, `CACHE_NAME` bump, `RUN_DB_TESTS=1`, globs lint/format explícitos, **nunca PowerShell para texto**, pins existentes intactos.
- Zod `.nullable()`; sin `;`; lint/format; seeder idempotente.
- Modelo `PresupuestoCentroCosto` prematuro existe con `timestamps:false` — alinear a la tabla (created_at/updated_at, sin paranoid: schema no tiene `deleted_at`).

## Criterios de aceptación

1. `db:migrate` crea3 tablas +2 columnas + backfill idempotente de distribuciones default (CHECKs, FKs compuestos, uniques) — idempotente con pins; modelo alineado.
2. `db:seed` → admin con**16** permisos (pins actualizados en2 tests).
3. API presupuestos: CRUD con guards (periodo inmutable →400/409, `asignado < consumo` →409, desactivar con movimientos →409, delete con movimientos →409), scope empresa →403, `disponible` derivado.
4. Distribuciones: PUT reemplaza reparto solo en `pendiente_revision` (fuera →409), centro de otra empresa →400, suma ≠100% →400; auto-default100% al crear concepto.
5. Reserva: aprobar solicitud con distribuciones → movimiento `reservado` + `monto_reservado` actualizado (pin: contador en DB); sin presupuesto mensual → cae al anual `mes=0`; sin presupuesto → aprueba sin movimiento; excede → aprobación409/400 y **rollback completo** (solicitud sigue `pendiente_revision`); rechazar no reserva.
6. Vista `/app/presupuestos` con contadores y dialog de movimientos; solicitud con editor de reparto; menú Compras con3 entradas.
7. Suite completa verde, lint/format, ningún pin roto.

## Llamadas del builder-check (resueltas)

1. **Backfill de distribuciones legadas → sí, en la migración** (idempotente,100% → centro de la solicitud): sin él, solicitudes `pendiente_revision` preexistentes nunca aprobarían (suma=0). Va en alcance/criterio1.
2. **`precio_estimado` obligatorio al aprobar → sí, réplica del schema** (mensaje exacto del trigger): reserva con precio NULL sub-reservaría en silencio. Ajuste: fixture de aprobación en `solicitudesHttp.test.js` pasa a incluir `precio_estimado` (cambio de fixture, no de contrato).
3. **Cambio de centro tras crear defaults → remapear solo el default exacto** (1 fila,100%, centro viejo); repartos custom intactos. Evita tanto el centro silencioso viejo como destruir trabajo del usuario.

## Qué queda al builder

- Distribución de columnas/labels y UX exacta del editor de reparto.
- Orden de tasks (plan).
- Presentación del diálogo de movimientos (tabla vs panel).
