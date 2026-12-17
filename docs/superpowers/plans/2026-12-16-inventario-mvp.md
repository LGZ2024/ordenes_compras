# Inventario MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Cada recepción de producto inventariable genera su entrada de inventario y suma existencias por almacén, con consulta de existencias/movimientos y ajustes manuales corregibles.

**Architecture:** Migración guarded crea las 2 tablas desde modelos existentes. Hook transaccional en `createRecepcion` (misma tx) crea movimiento `entrada` por línea inventariable y upsert atómico de existencia vía helper compartido. Módulo nuevo `src/modules/inventario` expone existencias/movimientos/ajustes tras permiso `inventario:gestionar`.

**Tech Stack:** Node ESM, Express 5, Sequelize/MySQL (raw upsert `ON DUPLICATE KEY UPDATE`), Jest ESM, EJS + JS vanilla.

**Spec:** `docs/superpowers/specs/2026-12-16-inventario-mvp-design.md`

## Global Constraints

- Corte v1 compras = factura aprobada. Pagos/CxP/tesorería NO se tocan (add-on futuro; `aplicaciones_pago.factura_id` INTEGER→UUID queda anotado para ese módulo, no se arregla aquí).
- Almacén requerido SOLO si la recepción tiene ≥1 línea producto con `controla_inventario=true` y `cantidad_recibida > 0`. Recepción solo servicios/sin control: sin movimiento, almacén opcional como hoy.
- Bloqueo decisión A: update de conceptos/almacén y delete de recepción con movimientos → 409. Update solo `observaciones` permitido siempre.
- Permiso único nuevo: `inventario:gestionar`. La entrada automática NO lo requiere (cuelga de `recepciones:gestionar`).
- Migraciones idempotentes con guard `tableExists`; correr `npm run db:migrate` dos veces (2ª sin cambios). Verificación DB siempre serial: `$env:RUN_DB_TESTS='1'; npm test -- -w 1`.
- Commits convencionales por tarea, push final a `origin`. NUNCA stagear `.env`.
- Service worker: bump v41→v42 solo en T4 (cuando exista JS nuevo de vista).

## Review Focus

1. **Dos recepciones parciales del mismo producto/almacén** (incluso concurrentes): existencias = suma exacta, sin lost-update. PIN: test T2 con 2 recepciones parciales → existencia = suma; upsert atómico en SQL, no read+write en JS.
2. **Update solo observaciones con movimientos**: debe pasar (sin impacto stock); update conceptos mismo caso → 409. PIN: ambos tests en T2.
3. **Orden mixta producto+servicio**: solo línea producto-control genera movimiento y exige almacén; servicio no. PIN: test T2 orden mixta.
4. **Ajuste negativo sin fila de existencia previa** o mayor al saldo: 409 "Existencia insuficiente", nunca existencia negativa ni crash por null. PIN: tests T3 ambos casos.
5. **Línea inventariable con `cantidad_recibida = 0`** (rechazo total de línea): sin movimiento y sin exigir almacén por esa línea. PIN: test T2.

---

### Task 1: Migración tablas inventario + asociaciones

**Files:**
- Create: `src/db/migrations/20261216410000-create-inventario.cjs`
- Modify: `src/config/modelAssociations.js` (registrar MovimientoInventario e InventarioExistencia)
- Test: `src/__tests__/inventarioMigrations.test.js`

**Interfaces:**
- Consumes: modelos existentes `MovimientoInventario` (`src/models/movimientos_inventario.js`), `InventarioExistencia` (`src/models/inventario_existencias.js`) — no se modifican.
- Produces: tablas `movimientos_inventario` (FKs almacenes/productos/conceptos_recepcion/usuarios; únicos `uq_movimiento_inventario_recepcion`, `uq_movimiento_inventario_solicitud_etapa`) e `inventario_existencias` (PK `(almacen_id, producto_id)`, FKs, CHECK `cantidad_existente >= 0`); asociaciones `movimiento.almacen`, `movimiento.producto`, `movimiento.conceptoRecepcion`, `movimiento.usuario`, `existencia.almacen`, `existencia.producto`.

- [x] **Step 1: Test RED** — `inventarioMigrations.test.js` con patrón `catalogsMigrations.test.js` (`describeDb` gated por `RUN_DB_TESTS`): `showAllTables()` contiene ambas tablas; `SHOW INDEX` confirma PK compuesta y único `concepto_recepcion_id`; CHECK presente vía `SHOW CREATE TABLE` o insert crudo negativo rechazado → FAIL (tablas no existen).
- [x] **Step 2: Correr y ver fallar** — `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="inventarioMigrations"` → FAIL.
- [x] **Step 3: Implementar migración** guarded (`tableExists` por tabla; `down` drop existencias→movimientos) creando columnas/FKs/únicos/CHECK espejo de los modelos.
- [x] **Step 4: Asociaciones** en `setupAssociations` según Interfaces; `node --check src/config/modelAssociations.js`.
- [x] **Step 5: Migrar ×2 y ver pasar** — `npm run db:migrate` (aplica) + segunda corrida "sin migraciones pendientes"; test → PASS.
- [x] **Step 6: Commit** — `feat(db): migracion de tablas de inventario`.

### Task 2: Entrada automática en recepción + bloqueos

**Files:**
- Create: `src/modules/inventario/services/existencias.service.js` — exporta `sumarExistencia(almacenId, productoId, delta, transaction)`: raw `INSERT INTO inventario_existencias ... ON DUPLICATE KEY UPDATE cantidad_existente = cantidad_existente + VALUES(cantidad_existente), updated_at = NOW()` con replacements.
- Modify: `src/modules/compras/services/recepciones.service.js` — en `createRecepcion` capturar retorno de `validarLineas` y tras `bulkCreate` llamar helper interno; guards en `updateRecepcion`/`deleteRecepcion`.
- Test: `src/__tests__/inventarioHttp.test.js` (nueva; T3 la extiende)

**Interfaces:**
- Consumes: T1 tablas/asociaciones; productos vía `Producto.findAll({ where: { id: ids }, attributes: ['id','controla_inventario'] })` dentro de tx.
- Produces: helper interno `registrarEntradasInventario({ conceptosCreados, conceptosOrden, orden, almacenId, userId, transaction })` en recepciones.service.js: por cada par (creado, orden) con `tipo_concepto='producto'`, control=true, `cantidad_recibida > 0` → crea movimiento entrada (`costo = round4(precio_unitario × (orden.tipo_cambio_mxn || 1))`) + `sumarExistencia`. Si hay inventariables y `almacenId == null` → `ValidationError('El almacén es requerido para productos inventariables')` ANTES de crear recepción. Helper `assertRecepcionSinInventario(recepcionId, transaction)`: busca movimientos por `concepto_recepcion_id IN (ids de conceptos de la recepción)`; si hay → `ConflictError('La recepción ya genero movimientos de inventario; corrija con ajustes')`.

- [x] **Step 1: Tests RED** en `inventarioHttp.test.js` (fixtures: reutilizar patrón de `recepcionesHttp.test.js` — orden enviada con producto control=true, almacen de su empresa): (a) recepción producto-control con almacén → 201, movimiento entrada existe con cantidad/costo, existencia = cantidad; (b) sin almacén → 400; (c) recepción solo servicio → 201 sin movimientos; (d) producto control=false → 201 sin movimientos; (e) 2 parciales mismo producto/almacén → existencia = suma (Review Focus 1); (f) línea `cantidad_recibida=0` única → sin movimiento ni exigencia almacén (Focus 5); (g) mixta producto+servicio → solo 1 movimiento (Focus 3); (h) update conceptos con movimientos → 409, update solo observaciones → 200 (Focus 2); (i) delete con movimientos → 409. Correr → FAIL (hoy: sin movimientos, sin bloqueos).
- [x] **Step 2: Implementar** `sumarExistencia` y hook en create (dentro de la tx existente, DESPUÉS de `bulkCreate` y antes de `recalcularEstado`); guard en update solo si `data.conceptos` presente o `data.almacen_id` distinto al actual (leer con lock ya existente); guard en delete antes de `destroy`.
- [x] **Step 3: Correr** `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="inventarioHttp|recepcionesHttp"` → PASS (regresión recepción incluida); `node --check` en ambos services.
- [x] **Step 4: Commit** — `feat(recepciones): entrada automatica a inventario al recibir`.

### Task 3: API inventario (existencias, movimientos, ajustes) + permiso

**Files:**
- Create: `src/modules/inventario/services/inventario.service.js`, `src/modules/inventario/controllers/inventario.controller.js`, `src/modules/inventario/routes/inventario.routes.js`, `src/modules/inventario/validation/inventario.schema.js`
- Create: `src/db/seeders/20261216500000-inventario.mjs` (patrón `20261211000001-recepciones.mjs`: `inventario:gestionar` + rol admin; seed-db lo recoge por glob, sin registro manual)
- Modify: `src/server/server.mjs` (montar `/api/inventario`)
- Test: extender `src/__tests__/inventarioHttp.test.js`; ajustar conteo si algún test aserta número absoluto de permisos admin

**Interfaces:**
- Consumes: `sumarExistencia` (T2) para ajuste positivo; `empresaScope`/`assertEmpresaAsignada` (`src/shared/utils/empresaAccess.js`), `parseListQuery`.
- Produces:
  - `listExistencias(query, userId)` → `{ rows, count, page, limit }` con include almacén + producto(+unidad); scope `empresaScope(userId, query.empresa_id)`; filtros `almacen_id`, search SKU/nombre producto (`Op.or` sobre include vía `where` producto o query ids — decisión implementador siguiendo patrón productos.service).
  - `listMovimientos(query, userId)` → paginado; scope = almacenes de empresas del usuario; filtros `almacen_id`, `producto_id`, `tipo`.
  - `registrarAjuste(data, userId)` → tx: assert almacén activo + empresa asignada, producto de misma empresa (activo o no); positivo → movimiento (costo null) + `sumarExistencia`; negativo → `findOne` existencia `lock: UPDATE`, si `!fila || saldo < cantidad` → `ConflictError('Existencia insuficiente')`, si no movimiento + decremento update fila. Retorna movimiento/with include para respuesta.
  - Rutas: `GET /existencias`, `GET /movimientos`, `POST /ajustes`, todas `requirePermission('inventario:gestionar')`. Schema `ajusteSchema`: `almacen_id`, `producto_id` idSchema, `tipo` enum solo ajustes, `cantidad` number >0 máx 999999999999.99 (DECIMAL(14,2) espejo), `comentario` opcional máx 500.

- [x] **Step 1: Tests RED** en inventarioHttp: existencias lista solo empresas del usuario y refleja entrada T2; movimientos lista filtra por tipo; ajuste positivo suma y crea movimiento; ajuste negativo ≤ saldo descuenta; negativo > saldo → 409 (Focus 4a); negativo sin fila previa → 409 sin crash (Focus 4b); sin permiso → 403 en los 3 endpoints; almacén de empresa ajena en ajuste → 403/400 según assertEmpresaAsignada. Correr → FAIL.
- [x] **Step 2: Implementar** service/controller/routes/schema/mount + seeder; `npm run db:seed`.
- [x] **Step 3: Correr** inventarioHttp + seeders tests → PASS; `npm run lint` limpio.
- [x] **Step 4: Commit** — `feat(inventario): API de existencias, movimientos y ajustes`.

### Task 4: Vista `/app/inventario` + sidebar + SW v42

**Files:**
- Create: `src/views/app/inventario.ejs`, `public/js/inventario.js` (patrón `almacenes.ejs`/`almacenes.js`: shell EJS + tabla + dialog)
- Modify: `src/server/viewRoutes.js` (`/app/inventario` → +1 ruta: pin conteo 17→18 en `appViews.test.js:357`), `src/views/partials/sidebar.ejs` (sección Compras: agregar `'inventario:gestionar'`, `'facturas:gestionar'`, `'facturas:aprobar'` a `seccionCompras` línea 49; entrada nav `fa-cubes` gate `inventario:gestionar`), `package.json` (agregar `public/js/inventario.js` a globs de `lint`, `format`, `format:check`), `public/service-worker.js` (v41→v42, VERSION 1.0.42)
- Test: pins en `src/__tests__/appViews.test.js` (bloque nuevo o extensión del de almacenes, mismo estilo)

**Interfaces:**
- Consumes: endpoints T3 (`/api/inventario/existencias`, `/movimientos`, `/ajustes`, `/api/almacenes/opciones`, `/api/empresas/opciones`, `/api/productos/opciones?empresa_id=`).

- [x] **Step 1: Pins RED** en appViews: vista contiene `data-view="inventario-view"` + tabla; JS contiene los 3 endpoints y `data-ajuste`; viewRoute count 18; sidebar contiene `inventario:gestionar`. Correr appViews → FAIL.
- [x] **Step 2: Implementar** EJS + JS (filtros empresa/almacén, paginación con clamp como resto de vistas, dialog ajuste con reload), viewRoute, sidebar, globs, SW v42.
- [x] **Step 3: Correr** `npm test -- --testPathPattern="appViews"` → PASS; `node --check public/js/inventario.js`; lint limpio.
- [x] **Step 4: Commit** — `feat(inventario): vista de existencias y ajustes (SW v42)`.

### Task 5: Verificación final + dist + cierre documental

**Files:**
- Modify: `dist/bundle.mjs` (rebuild), `docs/superpowers/plans/2026-12-16-inventario-mvp.md` (checkboxes), ledger `.superpowers/sdd/2026-12-16-inventario-mvp/progress.md` (crear)

- [x] `npm run db:migrate` ×2 sin pendientes; `npm run db:seed` idempotente.
- [x] `npm run lint` limpio.
- [x] `$env:RUN_DB_TESTS='1'; npm test -- -w 1` → todo verde (serial); `npm test` sin env → verde.
- [x] `npm run build:clean` → bundle regenerado commiteado (Passenger lo carga directo).
- [x] Ledger con tasks/commits/rulings; checkboxes del plan marcados; `git status` limpio; push `origin main`.

**Fuera de alcance (explícito):** salidas por consumo, solicitudes_inventario/traspasos, devoluciones a proveedor, valuación promedio ponderado, pagos/CxP/tesorería, adjuntos.
