# Recepciones de compra Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.
>
> **Ruling:** execute inline with `executing-plans` + `test-driven-development`; no git — tests + `.superpowers/sdd/2026-12-11-recepciones/progress.md` are the record.

**Goal:** Record real goods/service receipt against a sent purchase order (partial/full/rejected lines), and enforce the deferred completion guard so an order can only complete when every line's received quantity covers the ordered quantity.

**Architecture:** App-side replication of recepción/concepto triggers (no triggers installed); new migration creates the two schema tables (models already exist but tables were never provisioned). Receipt state (`parcial`/`completa`/`rechazada`) is always recomputed server-side; budget untouched. Ruling R1: rejected quantities do NOT consume the ordered pendiente.

**Tech Stack:** Express + Sequelize/MySQL + Zod + Jest (`RUN_DB_TESTS=1`) + EJS/vanilla JS.

**Spec:** `docs/superpowers/specs/2026-12-11-recepciones-design.md`.

## Global Constraints

- TDD RED→GREEN; `npm run lint` + `npm run format:check` green per task.
- No git repository: inline work + SDD ledger. Text edits UTF-8 only; never PowerShell ANSI.
- Triggers are NOT installed by migrations. Never run full `src/db/schema/ordenes_compras.sql`.
- **Ruling R1:** cap app-side = `Σ cantidad_recibida` over non-rechazada alive recepciones + new line ≤ ordered `cantidad`; `pendiente = cantidad − Σ cantidad_recibida` (same set); `cantidad_rechazada` never consumes pendiente; guard message for exceed = _"La cantidad recibida excede la cantidad ordenada"_.
- Guard message on completion = _"La orden no tiene todas las cantidades recibidas"_ (schema exact).
- Admin after seeding = **19** permissions. Pins: `seeders.test.js:35`, `catalogsSeeders.test.js:43`, `appViews.test.js` ALL_PERMS18→19.
- viewRoute count15→**16** (`appViews.test.js:210`); SW `ordenes-compra-v22`→**v24** (v23/1.0.22 initial release, audit fixes require a fresh cache); `VERSION 1.0.21`→**1.0.23**; explicit JS globs add `public/js/recepciones.js`.
- Scope every recepción through `orden.solicitud.empresa_id` via `assertEmpresaAsignada`; Zod nullable conventions; no semicolons; do not weaken pins.
- Folio `REC-{año}-{seq4}` (SQL MAX+1 including soft-deleted + one retry in a fresh transaction; MySQL REPEATABLE-READ keeps first snapshot stale).

## Review Focus

1. **Pendiente overflow (R1):** `cantidad_recibida > pendiente` → 400 exact cap message, no write; rejected qty must not shrink pendiente. Task3 pins.
2. **Stale order state:** create/update/delete racing order `enviada`→other state → 409 exact trigger messages, no write (lock order inside tx). Task3 pins.
3. **Completion guard:** `completarOrden` on order with missing receipts → 400 exact message, order stays `enviada`, solicitud untouched; with full receipts → 200 chain as today. Task3 pins (in `ordenesHttp.test.js`).
4. **Cross-empresa / permission:** recepción on another company's order → 403; without `recepciones:gestionar` → 403 on every route. Task3 pins.
5. **Estado auto-correctness:** client never sends `estado`; `completa` is cumulative (later recepción flips, earlier badges untouched); `rechazada` only when all its lines `cantidad_recibida=0`, and editing back >0 returns it to `parcial`. Task3 pins.

---

### Task 1: Migration + associations

**Files:**

- Create: `src/db/migrations/20261211000001-create-recepciones.cjs`, `src/__tests__/recepcionesMigrations.test.js`
- Modify: `src/config/modelAssociations.js` (imports + association block after ordenes)

**Interfaces:**

- Consumes: models `Recepcion`, `ConceptoRecepcion` (exist: `src/models/recepciones.js`, `src/models/conceptos_recepcion.js` — already paranoid/timestamps/uniques; do not redefine).
- Produces: aliases `recepcion.orden`, `recepcion.conceptos`, `recepcion.historial` is NOT an association (historial queried raw like `getOrden`); `conceptoRecepcion.recepcion`, `conceptoRecepcion.conceptoOrden`, `ordenCompra.recepciones`, `ordenCompra.hasMany(ConceptoRecepcion, as 'conceptosRecepcion')`.

- [ ] **Step 1: Write failing migration pins** (`describeDb`, mirror `ordenesMigrations.test.js`):
  - tables `recepciones` + `conceptos_recepcion` exist after up; `ordenes`/other tables untouched.
  - `recepciones`: `uq_recepciones_folio` unique; `estado` enum contains exactly `parcial/completa/rechazada`; `deleted_at` present; `idx_recepciones_orden` exists; FK `orden_compra_id`→`ordenes_compra`, `recibido_por`→`usuarios`, `almacen_id`→`almacenes`.
  - `conceptos_recepcion`: CHECK `cantidad_recibida >= 0`, `cantidad_rechazada >= 0`; unique (`recepcion_id`,`concepto_orden_id`); composite FKs (`recepcion_id`,`orden_compra_id`)→`recepciones` and (`concepto_orden_id`,`orden_compra_id`)→`conceptos_orden_compra`.
  - No `TRIGGER` objects anywhere in the two tables (query `information_schema`).
  - `up()` twice → idempotent; `down()` against preexisting tables refuses (fail-closed, no dropTable).
- [ ] **Step 2: Run `recepcionesMigrations.test.js` → EXPECT FAIL** (tables absent).
- [ ] **Step 3: Implement migration** `20261211000001-create-recepciones.cjs`: two `CREATE TABLE IF NOT EXISTS` with named uniques/indexes/composite FKs/CHECKs per schema L573-610; no triggers, no `almacen` backfill; `down()` raises explicit manual-rollback error (ruling: fail-closed), never drops.
- [ ] **Step 4: Add associations** in `modelAssociations.js`: the four belongsTo/hasMany listed in Interfaces (aliases exact).
- [ ] **Step 5: `npm run db:migrate` (up + idempotent re-run) + test → PASS**; lint/format.

---

### Task 2: Seeder permission admin→19

**Files:**

- Create: `src/db/seeders/20261211000001-recepciones.mjs`
- Modify: `src/modules/users/tests/seeders.test.js` (import + run + count 18→19), `src/__tests__/catalogsSeeders.test.js` (same + `toBe(19)` at line 43)

**Interfaces:** idempotent `up()` creating permiso `recepciones:gestionar` (descripcion _"Gestionar recepciones"_) + `RolPermiso` link to admin rol — copy `20261211000000-ordenes.mjs` shape exactly.

- [ ] **Step 1: Update both tests** (import new seeder, call it, counts 18→19) → run → EXPECT FAIL.
- [ ] **Step 2: Implement seeder** (findOrCreate Permiso + RolPermiso).
- [ ] **Step 3: `npm run db:seed` twice (idempotent) + both tests → PASS**; lint/format.

---

### Task 3: Recepción API + completion guard

**Files:**

- Create: `src/modules/compras/validation/recepcion.schema.js`, `src/modules/compras/services/recepciones.service.js`, `src/modules/compras/controllers/recepciones.controller.js`, `src/modules/compras/routes/recepciones.routes.js`, `src/__tests__/recepcionesHttp.test.js`
- Modify: `src/server/server.mjs` (import + `app.use('/api/recepciones', recepcionesRouter)` next to ordenes mount), `src/modules/compras/services/ordenes.service.js` (`completarOrden` guard only)

**Interfaces:**

- Produces (later tasks + tests rely on these exact names):
  - `createRecepcion(data, userId)` — data: `{orden_compra_id, fecha_recepcion: 'YYYY-MM-DD', observaciones?, conceptos: [{concepto_orden_id, cantidad_recibida, cantidad_rechazada?, observaciones?}]}` → returns `{...recepcion, conceptos, historial}`.
  - `updateRecepcion(id, data, userId)` — data: `{observaciones?, conceptos?}` (replace-all when `conceptos` present) → same shape.
  - `deleteRecepcion(id, userId)`, `getRecepcion(id, userId)`, `listRecepciones(query, userId)` (query: `page,limit,estado,orden_compra_id,search`; `search` matches recepción `folio`).
  - `recepcionesOpcionesOrdenes(query,userId)` — órdenes `enviada` de empresas asignadas, conceptos y pendiente R1; route `GET /opciones-ordenes` requires only `recepciones:gestionar` so receiver-only roles can operate.
  - Internal helper `calcularEstadoRecepcion(recepcionId, tx)` → `'completa' | 'parcial' | 'rechazada'` (cumulative over OC for `completa`; own lines for `rechazada`).
  - Routes: `GET /opciones-ordenes`, `POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id` — all behind `requirePermission('recepciones:gestionar')` (mirror `ordenes.routes.js`).

- [ ] **Step 1: Write failing HTTP tests** (`recepcionesHttp.test.js`, fixtures: reuse ordenes flow — OC in `enviada` via service calls, `S` headers + CSRF pattern from `ordenesHttp.test.js`):
  - **Happy partial:** OC `enviada`,1 line ordered 10 → recepción recibida 6, rechazada 0 → 201, folio `/^REC-\d{4}-\d{4}$/`, estado `parcial`, pendiente remaining 4.
  - **R1 rejection doesn't consume:** line ordered 10, recepción1 recibida 6 rechazada 4 (estado `rechazada`? — NO: recibida 6 >0 → estado `parcial`)… then recepción2 recibida 4 → 201 (pendiente computed WITHOUT counting rechazada) and OC can now `completar` → 200.
  - **Cap exceed (R1):** any single write with `Σ recibida (non-rechazada) + new > cantidad` → 400 _"La cantidad recibida excede la cantidad ordenada"_, nothing persisted.
  - **Cumulative completa:** two recepciones 5+5 → second one estado `completa`; first stays `parcial`.
  - **Rechazada:** all lines recibida 0 (rechazada >0) → estado `rechazada`; then PATCH adding recibida >0 → estado `parcial` again (no client `estado` accepted: sending `estado` in body ignored/rejected by Zod strip).
  - **Guards:** order not `enviada` (borrador/generada/completada) create→409 _"Solo se permiten recepciones para ordenes enviadas"_; update/delete after order leaves `enviada`→409 _"Solo se pueden modificar recepciones de ordenes enviadas"_; concepto of another orden→400; cross-empresa→403; no permiso role→403 on all 5 routes.
  - **Completion guard (edit `ordenesHttp.test.js`):** OC `enviada` with 0 receipts → `POST /:id/completar` → 400 _"La orden no tiene todas las cantidades recibidas"_, estado stays `enviada`; after full receipt → 200 → `completada`, solicitud `completada` (existing chain assertions still pass).
  - **List:** search by `REC-` folio hits; filter `estado`; `orden_compra_id` filter; pagination.
- [ ] **Step 2: Run `recepcionesHttp.test.js` + `ordenesHttp.test.js` → EXPECT FAIL** (404 routes / guard absent).
- [ ] **Step 3: Implement**
  - Zod schema: `createRecepcionSchema` (fecha_recepcion calendar-valid ISO date; conceptos `z.array(...).min(1)`; received/rejected quantities `0..9999999999.99` with two decimals; no `estado` field — strip), `updateRecepcionSchema`.
  - `createRecepcion`: up to2 fresh transactions; each locks orden `FOR UPDATE` → `assertEmpresaAsignada(orden.solicitud.empresa_id)` → estado must be `enviada` else 409 exact → computes folio `REC-` → validate each `concepto_orden_id` belongs to orden, IDs unique and alive else 400 → compute pendiente per line (R1) → `cantidad_recibida > pendiente` → 400 cap exact → bulkCreate lines → `calcularEstadoRecepcion` → set estado → historial initial (`writeHistorialRecepcion`, entity `recepcion`, `estado_nuevo` = computed); retry only duplicate `folio`, transaction must restart to see concurrent folio.
  - `updateRecepcion`: tx → lock recepción → lock/validate orden `enviada` (409 exact) → if `conceptos`: replace-all with R1 pendiente computed **excluding this recepción** → recompute estado → historial only when estado changed; `observaciones` update otherwise.
  - `deleteRecepcion`: lock + orden `enviada` 409 → `destroy()` (paranoid).
  - `getRecepcion`: include `orden (folio, estado)`, `conceptos (con conceptoOrden: cantidad, descripcion)`, historial `entidad='recepcion'`.
  - `listRecepciones`: `empresaScope` via ordenes of scoped solicitudes; allowedFilters `['estado','orden_compra_id']`; `search` = folio LIKE (simple column — no join-where, avoids the Sequelize count bug hit in Task4 órdenes); include `orden (folio)`.
  - **Guard in `ordenes.service.completarOrden`** (inside existing tx, before state change): for each alive `concepto_orden` of the order, `SUM(cantidad_recibida)` over `conceptos_recepcion` join `recepciones` (`estado <> 'rechazada'`, `deleted_at IS NULL`) `< cantidad` → throw `ValidationError('La orden no tiene todas las cantidades recibidas')`.
  - Controller + routes + mount (mirror ordenes).
- [ ] **Step 4: Targeted tests → PASS**; `npm test` unit green; lint/format.

---

### Task 4: Recepciones view + menu + SW v24 + OC detail entry

**Files:**

- Create: `src/views/app/recepciones.ejs`, `public/js/recepciones.js`
- Modify: sidebar (`src/views/partials/*.ejs` — Compras section 4→5 entries), landing, `src/server/viewRoutes.js` (+`viewRoute('/app/recepciones', 'recepciones:gestionar', ...)`), `package.json` (globs += `public/js/recepciones.js`), `public/service-worker.js` cache name v24 + `VERSION 1.0.23`, `src/views/app/ordenes.ejs` + `public/js/ordenes.js` (button "Registrar recepción" when estado `enviada` + `recepciones:gestionar` — EJS `includes('recepciones:gestionar')` guard like aprobadores), `src/__tests__/appViews.test.js`

**Interfaces:**

- Consumes: Task3 endpoints; `GET /api/recepciones?orden_compra_id=` for the OC-detail list section.
- Produces: view `/app/recepciones`; menu entry href `/app/recepciones` icon `fa-inbox` (FA4.7 — already verified bundled); `state` list with search/estado/pagination; create dialog prefilled from OC (`orden_compra_id` from query param `?orden=` or from OC detail navigation), grill lines showing cantidad/pendiente/recibida/rechazada editable recibida+rechazada; detail shows historial + edit/delete gated by orden estado.

- [ ] **Step 1: RED appViews pins** (extend existing describe; exact changes):
  - `viewRoute(` count 15→16; `read('src/server/viewRoutes.js')` contains `'/app/recepciones'`.
  - ALL_PERMS length 18→19 (pin in appViews + wherever `ALL_PERMS` defined).
  - Sidebar: `fa-inbox` + href present; "Compras" section lists5 links.
  - Landing contains recepciones link.
  - `read('public/js/recepciones.js')` registered in package.json globs; contains `/api/recepciones` + `estado` string.
  - EJS markers: `data-view` id, tbody/empty-state, create dialog grill (`data-rc-cantidad`), detalle `historial`.
  - Admin `GET /app/recepciones` → 200 + `'recepciones-view'`; limited (no permiso) → 302; expired token → 302 (existing loop patterns — add href to the for-loop arrays).
  - `ordenes.ejs` contains `Registrar recepcion` button; `ordenes.js` contains `recepciones` fetch string.
  - SW: `ordenes-compra-v24` + `1.0.23` pins (update existing SW assertions).
- [ ] **Step 2: Run `appViews.test.js` → EXPECT FAIL.**
- [ ] **Step 3: Implement view + JS**: list (folio, OC, fecha, recibido por, estado badges), toolbar search+estado, pagination (clamp after shrink), standalone create selector from `GET /api/recepciones/opciones-ordenes` (also preselect by `?orden=`); server supplies pending; detail (lines + edit mode, historial list, acciones gated), date-only formatting, apiFetch everywhere, confirm() on delete.
- [ ] **Step 4: Menu/landing/viewRoute/package/SW/OC-detail button.**
- [ ] **Step 5: appViews + unit + lint/format → PASS.**

---

### Task 5: Full verification + live smoke + ledger

- [ ] **Step 1:** `npm run db:migrate` idempotent; `npm run db:seed` ×2 (6+1 seeders); SQL: admin permisos = 19; `npm test` unit; full `RUN_DB_TESTS=1` suite; `npm run lint`; `npm run format:check`.
- [ ] **Step 2: live smoke (node server + browser):** Compras ×5; navigate OC `enviada` → Registrar recepción → partial receipt (6/10) → pendiente 4 shown; second recepción 4/10 → estado `completa`; completar OC → succeeds; attempt completar before full receipt on a fresh OC → toast _"La orden no tiene todas las cantidades recibidas"_; cap-exceed line blocked client+server; purge fixtures (recepciones + OCs created in smoke), stop server, close pages.
- [ ] **Step 3: ledger** `.superpowers/sdd/2026-12-11-recepciones/progress.md` — tasks, rulings (R1 deadlock rationale, fail-closed down, estado auto), deferred (inventario/almacen_id, facturas, notificaciones).

## Self-Review Notes

- Coverage: tables T1, admin19 T2, API+R1+guard T3, UI/menu/SW T4, verify/smoke T5. Non-goals: inventario, facturas, triggers, aprobación de recepción.
- Interfaces: service names exact; guard reuses `ValidationError` already imported in `ordenes.service.js`; folio helper copied from `createOrden`.
- Review Focus → T3 (items 1-5) + T4 (permiso/menu presence).
- Proportion: no algorithm bodies except R1 pendiente sum and `calcularEstadoRecepcion` semantics (both pinned by tests + spec).
