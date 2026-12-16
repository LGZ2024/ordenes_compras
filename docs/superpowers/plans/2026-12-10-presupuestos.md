# Presupuestos (asignación + reserva) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Ruling (cotizaciones precedent):** execute inline with `executing-plans` + `test-driven-development`; no git — tests + `.superpowers/sdd/2026-12-10-presupuestos/progress.md` are the record; checkpoints are commands.

**Goal:** Asignar presupuesto por centro+periodo, repartir solicitudes entre centros, y reservar automáticamente (con guards de disponibilidad) al aprobar una solicitud.

**Architecture:** Réplica app-side de los triggers del schema: `registrarMovimiento()` como único punto de escritura de `movimientos_presupuesto` (actualiza contadores con los guards exactos), llamado desde `decidir()` de solicitudes dentro de la misma transacción de aprobación. CRUD de presupuestos con guards de inmutabilidad; distribuciones replace-all vía PUT en solicitudes.

**Tech Stack:** Express + Sequelize/MySQL + Zod + Jest (`RUN_DB_TESTS=1`) + EJS/vanilla JS.

**Spec:** `docs/superpowers/specs/2026-12-10-presupuestos-design.md` (el plan argumenta desde el spec; el executor lee ambos).

## Global Constraints

- TDD: paso de test FALLA primero → implementa → PASA; `npm run lint` + `npm run format:check` verdes al cierre de cada task.
- Nunca PowerShell para edición de texto (solo tools edit/write o scripts Node UTF-8).
- Zod: `.nullable()` para opcionales anulables; `requireAtLeastOneKey` de `users/validation/common.schema.js` para updates parciales.
- Estilo: sin `;`, comillas simples, printWidth100; JS de vistas nuevo se agrega **explícitamente** a globs de lint/format en `package.json`.
- Scope: `empresaScope`/`assertEmpresaAsignada`; rutas kebab-case; `requirePermission('presupuestos:gestionar')` en todo el API de presupuestos; distribuciones usan `requirePermission('solicitudes:gestionar')`.
- Admin tras seeders = **16** permisos.
- `CACHE_NAME` service-worker `ordenes-compra-v20` → `v21`, `VERSION` `1.0.19` → `1.0.20`.
- Migraciones con guards `tableExists` (ejemplo: `20261210000000-create-cotizaciones.cjs`); **sin triggers** (política ledgerada).
- Pins existentes se actualizan, nunca se debilitan: `seeders.test.js:30` y `catalogsSeeders.test.js:41` (15→16), `appViews.test.js` `viewRoute(` count (13→14).
- Servidor corre en `:3000` con `node src/app.mjs` (NODE_ENV=development) para smoke.

## Review Focus

1. **Rollback de aprobación por excedente** — si la reserva excede el presupuesto, la solicitud debe quedar `pendiente_revision` (transacción completa). Test en Task4: `reserva excede -> aprobacion devuelve error y solicitud sigue pendiente`.
2. **Fallback mensual→anual** — lookup: mensual (`fecha_requerida||fecha_solicitud`, `mes=MONTH`) y si no existe, anual `mes=0`. Test en Task4: `cae al presupuesto anual cuando no existe el mensual`.
3. **Contadores nunca negativos** — guards de `liberacion_*`/`reserva_a_compromiso` replican `ROW_COUNT()=0` del trigger. Test en Task3: `registrarMovimiento liberacion_reserva sin reserva suficiente -> ValidationError`.
4. **Distribuciones solo en pendiente y centro de la misma empresa** — réplica de los3 triggers de la tabla. Tests en Task4: `PUT distribuciones en solicitud aprobada -> 409`, `PUT con centro de otra empresa -> 400`.
5. **Cross-empresa en presupuestos** — usuario de empresa B no ve/edita/borra presupuestos de empresa A. Test en Task3: `scope por empresa -> lista vacia y get/patch/delete -> 403`.

---

### Task 1: Migración + modelos + asociaciones

**Files:**

- Create: `src/db/migrations/20261210000002-create-presupuestos.cjs`
- Create: `src/models/distribuciones_centro_costo.js`
- Modify: `src/models/presupuestos_centro_costo.js` (hoy `timestamps:false` — mapear `created_at`/`updated_at`; sin paranoid: la tabla no tiene `deleted_at`)
- Modify: `src/models/movimientos_presupuesto.js` (hoy `timestamps:false` — mapear solo `createdAt:'created_at'`, `updatedAt:false`; sin paranoid)
- Modify: `src/config/modelAssociations.js`
- Test: `src/__tests__/presupuestosMigrations.test.js`

**Interfaces:**

- Produces (para tasks posteriores): modelos `PresupuestoCentroCosto` (attrs: `empresa_id, centro_costo_id, anio, mes, monto_asignado, monto_reservado, monto_comprometido, monto_real, activo`), `MovimientoPresupuesto` (`presupuesto_id, orden_compra_id?, tipo, entidad, entidad_id, monto, usuario_id, comentario?, created_at`), `DistribucionCentroCosto` (`concepto_solicitud_id, centro_costo_id, porcentaje, created_by?`); asociaciones `presupuesto.empresa`, `presupuesto.centroCosto`, `movimiento.presupuesto`, `movimiento.usuario`, `distribucion.concepto`, `distribucion.centroCosto`.

- [ ] **Step 1: Write the failing test** (`src/__tests__/presupuestosMigrations.test.js`, patrón `cotizacionesMigrations.test.js`, `describeDb`)

```js
// assertions:
// 1) showAllTables arrayContaining ['presupuestos_centro_costo','movimientos_presupuesto','distribuciones_centro_costo']
// 2) information_schema.COLUMNS: conceptos_solicitud has 'moneda_estimacion' + 'tipo_cambio_mxn_estimado'
// 3) CHECK_CONSTRAINTS count on the 3 new tables >= 10
// 4) backfill idempotente: import migration (.cjs default export), insert raw concepto fixture
//    (con solicitud fixture, SIN distribuciones), await migration.up(sequelize.getQueryInterface(), sequelize),
//    expect 1 fila distribucion con porcentaje=100 y centro = solicitud.centro_costo_id;
//    re-run up() again -> no duplicate rows; cleanup (concepto, solicitud, dists, fixtures)
// 5) pin de guard: insert movimientos_presupuesto con monto=0 -> rejects (CHECK monto > 0)
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/presupuestosMigrations.test.js`
Expected: FAIL (tablas no existen)

- [ ] **Step 3: Implement the migration** `20261210000002-create-presupuestos.cjs`

- `module.exports = { up }` con guards `tableExists` por tabla (patrón cotizaciones).
- `presupuestos_centro_costo`: columnas del schema exacto; uniques: `uq_presupuesto_centro_periodo (empresa_id, centro_costo_id, anio, mes)`; CHECKs: `anio >= 2000`, `mes BETWEEN 0 AND 12`, `monto_* >= 0` (4); FKs: `empresa_id→empresas`, `centro_costo_id→centros_costos`, compuesta `(empresa_id, centro_costo_id)→centros_costos(empresa_id, id)`.
- `movimientos_presupuesto`: columnas exactas; CHECK `monto > 0`; FK `presupuesto_id→presupuestos_centro_costo`, `orden_compra_id→ordenes_compra` **solo si `tableExists('ordenes_compra')`** (tabla futura — guard), `usuario_id→usuarios`; índices `idx_movimiento_entidad (entidad, entidad_id)`, `idx_movimiento_presupuesto_orden (orden_compra_id)`; ENUM de los6 tipos.
- `distribuciones_centro_costo`: columnas; `uq_distribucion_concepto_centro (concepto_solicitud_id, centro_costo_id)`; CHECK `porcentaje > 0 AND porcentaje <= 100`; FKs: concepto `ON DELETE CASCADE`, centro, `created_by→usuarios`.
- `conceptos_solicitud`: ADD COLUMN `moneda_estimacion char(3) NOT NULL DEFAULT 'MXN'` + FK `→monedas(codigo)`, ADD COLUMN `tipo_cambio_mxn_estimado decimal(18,8) NOT NULL DEFAULT 1`, CHECK `chk_concepto_solicitud_tipo_cambio_estimado` (`tc > 0 AND (moneda <> 'MXN' OR tc = 1)`) — con guard `tableExists('conceptos_solicitud')` y verificación de columna ausente antes de ADD (idempotencia).
- **Backfill** (al final de `up`, idempotente): `INSERT INTO distribuciones_centro_costo (concepto_solicitud_id, centro_costo_id, porcentaje, created_at) SELECT cs.id, sc.centro_costo_id, 100, NOW() FROM conceptos_solicitud cs JOIN solicitudes_compra sc ON sc.id = cs.solicitud_id WHERE NOT EXISTS (SELECT 1 FROM distribuciones_centro_costo d WHERE d.concepto_solicitud_id = cs.id)`.

- [ ] **Step 4: Fix models + associations**

- `presupuestos_centro_costo.js`: `timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at'` (quitar `timestamps:false`).
- `movimientos_presupuesto.js`: `timestamps: true, createdAt: 'created_at', updatedAt: false`.
- Nuevo `distribuciones_centro_costo.js`: attrs del schema, `tableName: 'distribuciones_centro_costo'`, timestamps `created_at` only (`updatedAt:false`), sin paranoid.
- `modelAssociations.js`: `PresupuestoCentroCosto.belongsTo(Empresa/ CentroCosto)` (alias `empresa`/`centroCosto`), `MovimientoPresupuesto.belongsTo(PresupuestoCentroCosto as 'presupuesto')`, `.belongsTo(Usuario as 'usuario')`, `DistribucionCentroCosto.belongsTo(ConceptoSolicitud as 'concepto')`, `.belongsTo(CentroCosto as 'centroCosto')`, `.belongsTo(Usuario as 'usuario')` — **agregar imports; no romper `associationsReady`** (patrón actual: setea al final).

- [ ] **Step 5: Run test to verify it passes** → mismo comando, PASS
- [ ] **Step 6: `npm run db:migrate` (aplica, idempotente) + `npm run lint` + `npm run format:check`**

---

### Task 2: Seeder de permiso (admin → 16)

**Files:**

- Create: `src/db/seeders/20261210000001-presupuestos.mjs`
- Modify: `src/modules/users/tests/seeders.test.js:30` (15→16)
- Modify: `src/__tests__/catalogsSeeders.test.js:41` (15→16) y su título `:28`

**Interfaces:**

- Produces: permiso global `presupuestos:gestionar`; admin rol con16 `rol_permisos`.

- [ ] **Step 1: Update both count assertions to 16 (failing first)** — cambiar `.toBe(15)` → `.toBe(16)` en los2 archivos (el seeder nuevo aún no existe → FAIL)
- [ ] **Step 2: Run both test files → EXPECT FAIL (count 15 vs 16)**

Run: `npx cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/seeders.test.js src/__tests__/catalogsSeeders.test.js`

- [ ] **Step 3: Implement seeder** `20261210000001-presupuestos.mjs` — patrón exacto del seeder cotizaciones (`findOrCreate` permiso `presupuestos:gestionar` + attach a rol `admin`; siempre re-ejecutable)
- [ ] **Step 4: `npm run db:seed` (5 seeders idempotentes) + re-run both tests → PASS**
- [ ] **Step 5: lint + format**

---

### Task 3: API presupuestos (CRUD + movimientos + `registrarMovimiento`)

**Files:**

- Create: `src/modules/compras/validation/presupuesto.schema.js`
- Create: `src/modules/compras/services/presupuestos.service.js`
- Create: `src/modules/compras/controllers/presupuestos.controller.js`
- Create: `src/modules/compras/routes/presupuestos.routes.js`
- Modify: `src/server/server.mjs` (mount `app.use('/api/presupuestos', presupuestosRouter)` junto a cotizaciones)
- Test: `src/__tests__/presupuestosHttp.test.js`

**Interfaces:**

- Consumes: modelos Task1, `empresaScope`/`assertEmpresaAsignada`, `requirePermission`, `validateSchema`, `paginated/created/updated/removed/success` de `shared/utils/response.js`, `ConflictError/NotFoundError/ValidationError` de `shared/errors/` (mismos imports que `cotizaciones.service.js`).
- Produces (para Task4):
  - `listPresupuestos(query, userId) -> { rows, count, page, limit }` — filtros `empresa_id`, `anio`; cada row incluye `disponible` derivado = `Number(monto_asignado) − reservado − comprometido − real`.
  - `getPresupuesto(id, userId)`, `createPresupuesto(data, userId)`, `updatePresupuesto(id, data, userId)`, `deletePresupuesto(id, userId)`, `listMovimientos(presupuestoId, userId)`.
  - **`registrarMovimiento({ presupuesto_id, tipo, entidad, entidad_id, monto, usuario_id, comentario?, orden_compra_id? }, transaction) -> Promise<MovimientoPresupuesto>`** — inserta fila y actualiza contadores en la MISMA transacción con los guards/mensajes exactos del trigger `trg_movimiento_presupuesto_bi` (tabla de la spec); lanza `ValidationError` con esos mensajes; lanza `NotFoundError` si el presupuesto no existe.
- Rutas (todas `requirePermission('presupuestos:gestionar')`): `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `GET /:id/movimientos`.

- [ ] **Step 1: Write the failing test** `presupuestosHttp.test.js` (fixture: empresa+centro+usuario con permiso vía `makeUser`-patrón cotizaciones, login+csrf helper copiado de `cotizacionesHttp.test.js`)

```js
// pins:
// 'presupuestos CRUD con guards': POST201 (disponible == monto_asignado en response);
//   POST duplicado (empresa,centro,anio,mes) -> 409;
//   PATCH solo monto_asignado/activo -> 200 con monto actualizado;
//   PATCH intentando cambiar anio (payload {anio: 2027}) -> 400;
//   DELETE sin movimientos -> 200; GET /:id -> 404 tras delete
// 'guards de consumo': create + registrarMovimiento via import del servicio (tipo 'reservado', monto <= asignado) ->
//   PATCH monto_asignado < reservado -> 409;
//   PATCH activo:false con reservado>0 -> 409;
//   DELETE con movimientos -> 409
// 'registrarMovimiento guards (patron trigger)': reserva excede disponible -> ValidationError mensaje
//   'El movimiento excede el presupuesto disponible';
//   liberacion_reserva sin reserva -> 'La liberacion excede la reserva existente';
//   monto 0 -> error; movimiento inmutable: UPDATE/DELETE directos SQL -> rejects
// 'scope por empresa': usuario empresa B: GET lista sin presupuestos de A (data vacia),
//   GET/PATCH/DELETE id de A -> 403
// 'movimientos listados': tras2 registrarMovimiento, GET /:id/movimientos -> length2, ordenado id DESC,
//   campos tipo/monto/entidad presentes
```

- [ ] **Step 2: Run → EXPECT FAIL** (mismo comando del patrón, archivo nuevo)
- [ ] **Step 3: Implement schema + service + controller + routes + mount**
  - `presupuesto.schema.js`: `createPresupuestoSchema` { `empresa_id: idSchema`, `centro_costo_id: idSchema`, `anio: z.number().int().min(2000)`, `mes: z.number().int().min(0).max(12)`, `monto_asignado: z.number().min(0)` }; `updatePresupuestoSchema` = parcial de { `monto_asignado`, `activo` } + `requireAtLeastOneKey`.
  - Service (patrón `cotizaciones.service.js`): create → verify centro pertenece a la empresa (query `CentroCosto` where id+empresa_id → si no, `ValidationError` 'El centro de costo no pertenece a la empresa' antes del INSERT — el FK compuesto daría500); unique → `toConflict`. update → ignores/clamps campos fuera del parcial (Zod ya los filtra); validación post-load: `if (nuevoAsignado < reservado+comprometido+real) throw ConflictError('La asignacion no puede ser menor que los montos reservados, comprometidos y reales')`; `if (activo===false && (reservado>0||comprometido>0||real>0)) throw ConflictError('No se puede desactivar un presupuesto con movimientos vigentes')`. delete → si `MovimientoPresupuesto.count({presupuesto_id}) > 0` → `ConflictError('No se puede eliminar un presupuesto con movimientos')`, si no destroy.
  - `registrarMovimiento`: transacción ya proveída; `monto > 0` si no `ValidationError('El monto del movimiento debe ser mayor que cero')`; switch por tipo con guards exactos (UPDATE condicional + ROW_COUNT vía `sequelize.query` afectando filas o `Presupuesto.update(..., {where: {...guards}})` + `count===0` → throw con el mensaje de la tabla de la spec); luego insert del movimiento. **UPDATE del contador y INSERT del movimiento en la misma transacción.**
  - Controller/routing: CRUD + movimientos; `:id` parseado a Number (patrón existente); mount en `server.mjs`.

- [ ] **Step 4: Run test → PASS**
- [ ] **Step 5: lint + format + regression rápida** (`npm test`)

---

### Task 4: Distribuciones + reserva en aprobación

**Files:**

- Modify: `src/modules/compras/validation/solicitud.schema.js` (conceptoSchema += `moneda_estimacion`, `tipo_cambio_mxn_estimado`; export `distribucionesSchema`)
- Modify: `src/modules/compras/services/solicitudes.service.js` (defaults, remapeo, precio-check, hook reserva, PUT service fn)
- Modify: `src/modules/compras/controllers/solicitudes.controller.js` (`setDistribuciones`)
- Modify: `src/modules/compras/routes/solicitudes.routes.js` (`PUT /:id/distribuciones`)
- Modify: `src/__tests__/solicitudesHttp.test.js` (fixture de aprobación gana `precio_estimado: 10`)
- Test: `src/__tests__/presupuestosHttp.test.js` (suite nueva `describe('reserva al aprobar')`)

**Interfaces:**

- Consumes: `registrarMovimiento` (Task3), modelos Task1, `decidir()` existente.
- Produces:
  - `conceptoSchema` acepta `moneda_estimacion?: 'MXN'|moneda` (default 'MXN') y `tipo_cambio_mxn_estimado?: number` (default 1; refine: si moneda≠MXN → tc>0; si MXN → tc=1 se fuerza al guardar).
  - `distribucionesSchema = z.object({ distribuciones: z.array(z.object({ concepto_solicitud_id: idSchema, centro_costo_id: idSchema, porcentaje: z.number().gt(0).max(100) })).min(1) })`
  - `PUT /api/solicitudes/:id/distribuciones` → `solicitudesController.setDistribuciones` → `setDistribuciones(id, data, userId)` en `solicitudes.service.js`.
  - `reservarPresupuestoSolicitud(solicitud, userId, transaction)` — llamado desde `decidir()` solo cuando `nuevoEstado === 'aprobada'`, después del `save` de la solicitud y del historial.

- [ ] **Step 1: Write the failing tests**

a) En `presupuestosHttp.test.js`, suite `reserva al aprobar` (fixture: empresa, centro, usuario admin-permisos `solicitudes:aprobar`+`solicitudes:gestionar`+`presupuestos:gestionar`, presupuesto, solicitud `pendiente_revision` con concepto `precio_estimado`):

```js
// 'reserva basica': presupuesto mensual (anio2026, mes 12) monto_asignado 1000;
//   solicitud fecha_solicitud '2026-12-10' (=> mes12), concepto cantidad 2 × precio 100 × tc 1, dist default 100% centro;
//   POST /api/solicitudes/:id/aprobar -> 200;
//   DB: movimiento tipo 'reservado' monto 200 entidad 'solicitud'; presupuesto.monto_reservado == 200; disponible == 800
// 'fallback anual': solo presupuesto mes=0 (anio2026, monto 500); aprobar -> monto_reservado del anual == monto
// 'sin presupuesto': sin filas; aprobar -> 200 y cero movimientos
// 'excede': asignado 150, concepto total 200; aprobar -> status 400/409;
//   DB: solicitud.estado sigue 'pendiente_revision' (rollback) y monto_reservado == 0
// 'precio requerido': concepto con precio_estimado null; aprobar -> 400 mensaje 'Todos los conceptos
//   requieren precio estimado para validar presupuesto'; solicitud sigue pendiente
// 'rechazar no reserva': POST /rechazar -> 200; movimientos count == 0
// 'PUT distribuciones happy': solicitud pendiente con2 conceptos; PUT reparto [{cs1, centro, 60},{cs1, centro2, 40},
//   {cs2, centro, 100}] -> 200; GET detalle -> distribuciones reflejadas
// 'PUT distribuciones guards': PUT en solicitud aprobada -> 409;
//   PUT con centro de OTRA empresa -> 400; PUT suma concepto != 100 (ej {cs1, c, 50}) -> 400;
//   PUT con porcentaje 0 -> 400 (Zod gt(0))
// 'default al crear concepto': POST /api/solicitudes (con concepto) -> GET detalle ->
//   concepto tiene 1 distribucion porcentaje 100 == centro_costo_id de la solicitud
// 'remapeo de default al cambiar centro': solicitud pendiente con solo default; PATCH centro_costo_id -> otro centro
//   de la MISMA empresa -> GET detalle -> distribucion apunta al centro nuevo;
//   (y con reparto custom de2 filas: PATCH centro -> reparto NO cambia)
```

b) En `solicitudesHttp.test.js`: fixture existente que aprueba agrega `precio_estimado: 10` al concepto (ajuste de fixture, contrato intacto).

- [ ] **Step 2: Run → EXPECT FAIL** (ambos archivos)
- [ ] **Step 3: Implement**
  - Zod concepto: defaults `moneda_estimacion: 'MXN'`, `tipo_cambio_mxn_estimado: 1` + refine de paridad con `chk_concepto_solicitud_tipo_cambio_estimado`.
  - `createSolicitud`: después del `bulkCreate` de conceptos, crear distribuciones default `porcentaje: 100, centro_costo_id: solicitud.centro_costo_id, created_by: userId` para cada concepto nuevo (mismo transaction).
  - `updateSolicitud`: si trae `conceptos` (destroy+bulkCreate existente) → defaults sobre el `centro_costo_id` **ya aplicado**; si NO trae conceptos pero cambia `centro_costo_id` → remapear solo distribuciones que sean exactamente `porcentaje=100` y una-fila-para-ese-concepto con el centro viejo → centro nuevo.
  - `decidir()`: cuando `nuevoEstado==='aprobada'`, tras `writeHistorial`, `await reservarPresupuestoSolicitud(solicitud, userId, transaction)`.
  - `reservarPresupuestoSolicitud`: (1) `ConceptoSolicitud.findAll({where:{solicitud_id}, paranoid:false})` — si alguno `precio_estimado == null` → `ValidationError('Todos los conceptos requieren precio estimado para validar presupuesto')`; (2) por concepto: load distribuciones; si suma de porcentajes ≠ 100 → `ValidationError('El reparto de centros de costo debe sumar 100%')`; si0 filas → saltar concepto (paridad JOIN vacío); (3) agrupar monto por presupuesto destino con lookup exacto del trigger (mensual `anio=YEAR(fecha_requerida||fecha_solicitud)`, `mes=MONTH(...)`, `activo=true`, empresa → si no existe, misma empresa `mes=0`); (4) por cada destino: `registrarMovimiento({presupuesto_id, tipo:'reservado', entidad:'solicitud', entidad_id: solicitud.id, monto: ROUND(suma,2), usuario_id: userId, comentario:'Reserva automatica por aprobacion de solicitud'}, transaction)` (si `ROUND(suma,2) > 0`; sin destino → skip). **Cualquier throw propaga → rollback de la aprobación.**
  - `setDistribuciones(id, data, userId)`: assert empresa + `estado==='pendiente_revision'` si no `ConflictError('La distribucion solo puede cambiarse mientras la solicitud esta pendiente')`; validar cada `centro_costo_id` pertenece a `solicitud.empresa_id` y `activo` si no `ValidationError('El centro de costo no pertenece a la empresa de la solicitud')`; validar suma=100 por concepto; replace-all por concepto presente en el payload (`destroy`+`bulkCreate`, `created_by: userId`) en transacción. Controller `setDistribuciones` + ruta `PUT /:id/distribuciones` con `validateSchema(distribucionesSchema)`.
  - `GET /:id` de solicitud incluye `distribuciones` (include con `centroCosto`) para la UI.

- [ ] **Step 4: Run both tests → PASS** + `npm run db:seed` sigue idempotente
- [ ] **Step 5: lint + format + regression** (`RUN_DB_TESTS=1` suite completa al cierre del task)

---

### Task 5: Vista presupuestos + editor de reparto + menú

**Files:**

- Create: `src/views/app/presupuestos.ejs`, `public/js/presupuestos.js`
- Modify: `src/views/app/solicitudes.ejs` (sección "Reparto por centro" en dialog de detalle, tras `#detalle-historial`)
- Modify: `public/js/solicitudes.js` (cargar reparto en `openDetalle`, guardar vía PUT)
- Modify: `src/views/partials/sidebar.ejs` (entrada `fa-balance-scale` en Compras + `seccionCompras` += `presupuestos:gestionar`)
- Modify: `src/views/app/landing.ejs` (link `presupuestos:gestionar`)
- Modify: `src/server/viewRoutes.js` (`viewRoute('/app/presupuestos', 'presupuestos:gestionar', 'app/presupuestos')` → count 14)
- Modify: `package.json` (globs lint/format/format:check += `public/js/presupuestos.js`)
- Modify: `public/service-worker.js` (v20→v21, VERSION 1.0.19→1.0.20)
- Modify: `src/__tests__/appViews.test.js`

**Interfaces:**

- Consumes: API Task3/4; patrón de vista de `solicitudes.ejs`/`solicitudes.js` (toolbar, table-wrap, empty-state, pagination clamps, dialogs, `apiFetch`, toasts).
- Produces: pins de menú (entrada Compras =3: Solicitudes, Cotizaciones, Presupuestos).

- [ ] **Step 1: Write the failing pins** en `appViews.test.js` (patrón del test `cotizaciones view ships shell and flows`):

```js
// it('presupuestos view ships shell and flows'):
//   ejs: data-view="presupuestos-view", '<tbody></tbody>', 'empty-state',
//        includes('presupuestos:gestionar')  (botones editar/desactivar en dialog)
//   js: '/api/presupuestos', '/movimientos', 'estado' (columna activo), 'disponible'
//   package.json contiene 'public/js/presupuestos.js'
// sidebar: 'fa-balance-scale' + 'href="/app/presupuestos"' (agregar al test existente de seccion Compras)
// viewRoutes: match viewRoute( == 14  (actualizar de 13)
// mojibake list += 'presupuestos'; pagination-clamp files += 'presupuestos'
// ALL_PERMS += 'presupuestos:gestionar' (16)  (actualizar de 15)
// HTTP: admin landing contiene '/app/presupuestos'; limited no lo contiene;
//   GET /app/presupuestos admin -> 200 'presupuestos-view'; limited -> 302 (agregar al for existente)
// solicitudes pins: js contiene '/distribuciones' (nuevo it o extender 'solicitudes view ships shell and flows')
```

- [ ] **Step 2: Run appViews → EXPECT FAIL**
- [ ] **Step 3: Implement vista presupuestos** (`presupuestos.ejs` + `presupuestos.js`)
  - Toolbar: filtro empresa (selector `/api/empresas/opciones` — patrón vistas catálogo), filtro año (input number), botón **Nuevo presupuesto**.
  - Tabla: Empresa, Centro, Periodo (`Anual` si `mes===0` else `Mes N`), Asignado, Reservado, Comprometido, Real, Disponible, Estado (Activo/Inactivo), acciones Ver/Editar (+ Desactivar si `activo`).
  - Dialog crear/editar: select empresa → `GET /api/centros-costos/opciones?empresa_id=`, año, mes (select con opción `0 — Anual`), monto (solo editable en create; en edit solo monto/activo), checkbox activo.
  - Dialog movimientos (`GET /api/presupuestos/:id/movimientos`): tabla fecha/tipo/entidad/monto/comentario; `data-tipos` con labels de los6 tipos.
  - JS con `state.total = data.total` + clamp `state.page * state.limit < state.total` (pin).
- [ ] **Step 4: Implement editor de reparto en solicitud** (`solicitudes.ejs` + `solicitudes.js`)
  - En `openDetalle`: tras pintar historial, render por cada concepto: filas `[select centro (opciones de la empresa de la solicitud)] [input %] [Quitar]` + botón `+ Agregar centro`, precargadas desde `solicitud.distribuciones` (agrupadas por `concepto_solicitud_id`); guard visible solo si `estado === 'pendiente_revision'`.
  - Botón **Guardar reparto** → valida suma 100% por concepto en cliente (toast si no) → `PUT /api/solicitudes/:id/distribuciones` con `{distribuciones: [...]}` (plano) → toast + recarga detalle.
- [ ] **Step 5: sidebar + landing + viewRoutes + globs + SW bump** (valores exactos de Global Constraints)
- [ ] **Step 6: Run appViews → PASS** + `npm test` (unit) + lint + format

---

### Task 6: Full verification + live smoke

**Files:**

- Modify: `.superpowers/sdd/2026-12-10-presupuestos/progress.md` (ledger — crear con Setup rulings al inicio del task1)

- [ ] **Step 1: Full verification**

Run (en orden, todo verde):

1. `npm run db:migrate` — "sin migraciones pendientes" tras aplicar; re-run idempotente.
2. `npm run db:seed` —5 seeders idempotentes.
3. SQL: admin con16 permisos.
4. `npm test` — unit.
5. `npx cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit` —33+ suites verdes.
6. `npm run lint` + `npm run format:check`.

- [ ] **Step 2: Live browser** (evaluate-based; servidor `node src/app.mjs` en `:3000`, login `admin`):
  1. Compras muestra **3** entradas (Solicitudes, Cotizaciones, Presupuestos); `/app/presupuestos` carga, console limpia.
  2. Crear presupuesto vía UI (empresa→centro, año actual, mes actual, monto) → fila visible, `disponible` correcto.
  3. Crear solicitud con reparto custom (100% default → editar a dos centros si hay2; si solo1 centro, dejar default) → Guardar reparto OK.
  4. Aprobar solicitud → `monto_reservado` refrescado en la vista de presupuestos.
  5. Caso excedente: crear2º presupuesto con monto mínimo (1) y solicitud que exceda → aprobar → toast de error y solicitud sigue pendiente (recargar).
  6. Console sin errores de la app (favicon SSL pre-existente y avisos Toastify/a11y conocidos no cuentan).
  - Smoke fixtures: purgar con script Node al final (patrón cotizaciones: borrar impuestos→conceptos→movimientos→presupuestos→distribuciones→solicitudes→centros/usuarios de prueba); apagar servidor; cerrar página.

- [ ] **Step 3: Ledger** — marcar tasks completados + rulinges + bugs encontrados en `.superpowers/sdd/2026-12-10-presupuestos/progress.md`.

---

## Self-Review Notes

- Spec coverage: tablas+columnas+backfill (T1), permiso admin16 (T2), CRUD guards+scope+registrarMovimiento (T3), distribuciones+defaults+remapeo+precio-check+hook reserva+fallback anual+rollback (T4), vista+editor reparto+menú (T5), aceptación live (T6). Non-goals intactos (sin comprometido/real, sin triggers, sin edición de movimientos).
- Type consistency: `registrarMovimiento(data, transaction)` definido T3 y consumido T4 con los mismos campos; `setDistribuciones(id, data, userId)` en service+controller+route; rutas `/api/presupuestos` y `PUT /api/solicitudes/:id/distribuciones` fijadas en Interfaces y pins de T5.
- Review Focus: los5 puntos tienen su test en la task dueña (1-2 y 4-5 en T4/T3, 3 en T3).
- Proporción: sin cuerpos de código completos — solo firmas, mensajes exactos del schema y assertions de test.
