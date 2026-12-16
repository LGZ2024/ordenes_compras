# Facturas Implementation Plan

> **SUPERSEDED 2026-12-14:** este plan quedó obsoleto tras la auditoría BAC. Usar `docs/superpowers/plans/2026-12-14-facturas-remediacion-plan.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create core invoice system (scope A): 3 tables (facturas_proveedor, conceptos_factura, conceptos_factura_impuestos), approval flow, budget integration, and OC close billing; without document storage or payments.

**Architecture:** App-side schema replication (no triggers), TDD RED→GREEN with DB tests, migration creates 3 tables, models align, UI separates read (any permission) from mutates (gestionar/approval-only). All CRUD in single transazionale path with serializable concurrency.

**Tech Stack:** Node.js, Sequelize v6, MySQL v8, Zod validation, EJS templates, JS fetch wrappers. Migration: `20261214000000-create-facturas.cjs`. Permissions: `facturas:gestionar` + `facturas:aprobar`.

**Spec:** `docs/superpowers/specs/2026-12-14-facturas-design.md`

---

## Global Constraints

- Migration up creates exactly 3 tables, down fail-closed; no factura_documentos/pagos; up idempotente.
- Seed idempotente; admin21; roles facturas-gestionar y facturas-aprobar.
- Create solo OC enviada/completada no cerrada y matching empresa/proveedor/moneda.
- Fechas inválidas/cantidades fuera de DECIMAL/duplicados/concepto ajeno→400; totales derivados y CHECKs exactos.
- Variación precio/tasa permitida (importes reales CFDI).
- Enviar requiere conceptos y total>0; transiciones exactas; aprobado/cancelado inmutables.
- Aprobar limita cantidades a recibidas aceptadas acumuladas; movimientos comprometido_a_real correctos.
- Cierre solo OC completada sin facturas abiertas; libera compromiso residual una sola vez.
- Factura-only reviewer puede navegar/revisar sin facturas:gestionar; UI gatea por permiso.
- `npm run lint`, `npm run format:check`, `npm run verify`, full suite y `npm run build:prod`.

---

## Review Focus

Five likely failure modes most likely to bite a reasonable implementer:

1. **Duplicate folio on concurrent create** — UNIQUE `(empresa_id, proveedor_id, serie, folio)` collides; must retry in new transaction with REPEATABLE-READ.
2. **Cantidad excede recepción aceptada** — Approve flow must sum cantidad_recibida alive vs facturas aprobadas; off-by-one or race → 400 rollback.
3. **Compromiso presupuestario overflow** — registrarMovimiento rejects if exceso sobre compromiso no cabe; wrong sign or rounding → silent budget leak.
4. **Closing OC with pending borrador** — Cierre only OC completada sin borrador/pendiente_revision; falla si no se valida estado previo → facturas fantasmas.
5. **Reader mutates without permission** — UI EJS/JS gatea por data-can-gestionar / data-can-aprobar; apiFetch redirige 403 si falta; missing gate → 403 on create.

---

## Task Decomposition

### Task 1: Create migration `20261214000000-create-facturas.cjs`

**Files:**

- Create: `src/db/migrations/20261214000000-create-facturas.cjs`
- Modify: none (new file)

**Interfaces:**

- Consumes: none
- Produces: migration file with 3 table definitions

**Steps:**

- [ ] **Step 1:** Write migration up() creating `facturas_proveedor`, `conceptos_factura`, `conceptos_factura_impuestos` with FKs, CHECKs, UNIQUE constraints as per spec table rules; down() fail-closed throwing `Error` (not `null`).
- [ ] **Step 2:** Run `npx sequelize migration:create` to generate scaffold; verify file matches spec content.
- [ ] **Step 3:** Run `npm run migrate:up` locally; confirm tables created; run down to confirm fail-closed error.
- [ ] **Step 4:** Commit: `git add src/db/migrations/20261214000000-create-facturas.cjs; git commit -m "feat: add facturas migration up/down"`

---

### Task 2: Define Sequelize models + associations

**Files:**

- Create: `src/modules/compras/models/facturas-proveedor.model.js`
- Create: `src/modules/compras/models/conceptos-factura.model.js`
- Create: `src/modules/compras/models/conceptos-factura-impuestos.model.js`
- Modify: none new (models new)

**Interfaces:**

- Consumes: migration tables from Task 1
- Produces: model exports with `findByPk`, `findAll`, `create`, `update`, `destroy` (soft-delete forbidden)

**Steps:**

- [ ] **Step 1:** Write `facturas-proveedor.model.js` with fields matching schema: `id`, `empresa_id`, `proveedor_id`, `serie`, `folio`, `uuid_cfdi`, `estado`, `fecha_emision`, `fecha_vencimiento`, `subtotal`, `impuestos`, `retenciones`, `total`, `condicion_pago_id`, `emision_tipo`, `created_at`, `updated_at`; associate `belongsTo` Empresa, `belongsTo` Proveedor, `belongsTo` OrdenCompra (nullable); prohibit `destroy`; `down()` fail-closed reminder in comment.
- [ ] **Step 2:** Write `conceptos-factura.model.js` with fields: `id`, `factura_id`, `concepto_orden_id`, `cantidad`, `precio_unitario`, `base`, `importe`, `traslado`, `retencion`, `impuesto_id`, `concepto_orden_impuesto_id` (nullable); CHECK `total=ROUND(cantidad×precio+impuestos-retenciones,4)` via model `hooks.beforeValidate`; associate `belongsTo` FacturaProveedor, `belongsTo` ConceptoOrdenCompra (nullable).
- [ ] **Step 3:** Write `conceptos-factura-impuestos.model.js` with fields: `id`, `concepto_factura_id`, `concepto_orden_impuesto_id` (nullable), `tipo_impuesto`, `tasa_o_cuota`, `importe`, `exento`; unique index por (`concepto_factura_id`, `tipo_impuesto`, `factor`); associate `belongsTo` ConceptoFactura.
- [ ] **Step 4:** Run `npm run migrate:refresh` to reapply; verify models sync.
- [ ] **Step 5:** Commit all 3 model files + migration.

---

### Task 3: Create seeders for facturas

**Files:**

- Create: `src/db/seeders/20261214000000-facturas.seed.js`
- Modify: none (new file)

**Interfaces:**

- Consumes: Empresa, Proveedor, OrdenCompra seed data from earlier seeds
- Produces: 1 admin factura `borrador`, 1 factura `pendiente_revision`, minimal conceptos

**Steps:**

- [ ] **Step 1:** Write seeder using `bulkInsert` with safe `validation: false`; 1 factura admin con estado `borrador`, 1 con `pendiente_revision`; link to existing empresa/proveedor/orden from prior seeds.
- [ ] **Step 2:** Run `npm run seed:run`; verify 2 rows in each table; no FK violations.
- [ ] **Step 3:** Commit: `git add src/db/seeders/20261214000000-facturas.seed.js; git commit -m "feat: add facturas seeders"`

---

### Task 4: Implement facturas service — CRUD + estado transitions

**Files:**

- Create: `src/modules/compras/services/facturas.service.js`
- Modify: none (new file)

**Interfaces:**

- Consumes: models from Task 2, `registrarMovimiento` from presupuestos.service, `authenticate`, `loadActiveUser`
- Produces: `createFactura`, `updateFactura`, `sendFactura`, `approveFactura`, `rejectFactura`, `cancelFactura`, `closeFacturacionOrden`

**Steps:**

- [ ] **Step 1:** Write `createFactura(facturaData, user)` — validate empresa/proveedor/moneda match OC; folio unique retry in new tx; calculate base/impuestos/retenciones server-side ignoring client totals; create `borrador`; return factura.
- [ ] **Step 2:** Write `sendFactura(facturaId, user)` — `borrador→pendiente_revision`; exige ≥1 línea y `total>0`; datos fiscales/orden/concepts freeze; return updated factura.
- [ ] **Step 3:** Write `approveFactura(facturaId, user)` — `pendiente_revision→aprobada`; within same tx: sum `cantidad_recibida` alive recepciones vs facturas aprobadas acumuladas; if exceeds → throw 400 rollback total; compute `comprometido_a_real`; call `registrarMovimiento` for budget reservation; write historial `factura_proveedor`; return aprobada.
- [ ] **Step 4:** Write `rejectFactura(facturaId, user, motivo)` — `pendiente_revision→rechazada`; write motivo; return rechazada.
- [ ] **Step 5:** Write `cancelFactura(facturaId, user, motivo)` — `any→cancelada` (solo si no approved); write motivo; inmutable.
- [ ] **Step 6:** Write `closeFacturacionOrden(ordenId, userId)` — lock orden first; assert `completada`; assert no `borrador` ni `pendiente_revision` facturas for that orden; assert no previous close; set `facturacion_cerrada_en` + `facturacion_cerrada_por`; liberar compromiso residual por presupuesto (one-shot movimiento `liberacion_compromiso`); bloquear futuras creates/updates de facturas de esa OC; return éxito.
- [ ] **Step 7:** Run `RUN_DB_TESTS=1 npx jest src/modules/compras/services/facturas.service.test.js` — verify all paths pass or fail as expected.
- [ ] **Step 8:** Commit: `git add src/modules/compras/services/facturas.service.js; git commit -m "feat: add facturas service CRUD+transitions"`

---

### Task 5: Implement facturas routes

**Files:**

- Create: `src/modules/compras/routes/facturas.routes.js`
- Modify: none (new file)

**Interfaces:**

- Consumes: service from Task 4
- Produces: REST endpoints: `GET /api/facturas`, `GET /api/facturas/:id`, `POST /api/facturas`, `PUT /api/facturas/:id`, `POST /api/facturas/:id/send`, `POST /api/facturas/:id/approve`, `POST /api/facturas/:id/reject`, `POST /api/facturas/:id/cancel`, `POST /api/facturas/ordenes-opciones-cierre`

**Steps:**

- [ ] **Step 1:** Write route definitions with permission checks: read endpoints allow `facturas:gestionar` OR `facturas:aprobar`; mutates (create/send/cancel/close) require `facturas:gestionar`; approve/reject require `facturas:aprobar`.
- [ ] **Step 2:** Map each endpoint to corresponding service method from Task 4; wrap in `try/catch` with appropriate HTTP codes (400 validation, 403 permission, 409 unique folio, 400 business rule).
- [ ] **Step 3:** Export router; add to app main routes.
- [ ] **Step 4:** Run `npm run lint` and `npm run format:check` on new file.
- [ ] **Step 5:** Commit: `git add src/modules/compras/routes/facturas.routes.js; git commit -m "feat: add facturas routes with RBAC"`

---

### Task 6: Implement UI — facturas list, detail, create, send, approve, close

**Files:**

- Modify: `src/views/app/facturas.ejs` (new view, section Compras×6)
- Modify: `public/js/facturas.js` (new JS, gate by `data-can-gestionar` / `data-can-aprobar`)
- Modify: `public/js/ordenes.js` (add "Close billing" button when order `completada` and no pending borrador facturas)
- Modify: `src/views/app/ordenes.ejs` (add close-billing section, guard by `data-can-gestionar`)

**Interfaces:**

- Consumes: service endpoints from Task 5, permission flags from EJS locals, SW v25
- Produces: UI that gates actions, fetches lists, renders forms, handles submit

**Steps:**

- [ ] **Step 1:** Write `src/views/app/facturas.ejs` — table listing facturas with estado badge, columns: folio, proveedor, total, acciones (dependiendo permiso); add "Nueva factura" button visible only with `data-can-gestionar`.
- [ ] **Step 2:** Write `public/js/facturas.js` — `apiFetch('/api/facturas')` with error 403 handling; form submit create/send; inline edit send/reject with motivo textarea; close-order button handler that calls `POST /api/facturas/ordenes-opciones-cierre` then `closeFacturacionOrden`.
- [ ] **Step 3:** Modify `public/js/ordenes.js` — add `data-rc-cierre` badge when order `completada` and no borrador/pendiente_revision facturas; add "Cerrar facturación" button that opens modal, calls API, on success shows toast and refreshes list; disable button if user lacks `facturas:gestionar`.
- [ ] **Step 4:** Modify `src/views/app/ordenes.ejs` — insert close-billing section after recepciones, guarded by `data-can-gestionar`; render `data-rc-cierre` status.
- [ ] **Step 5:** Run `npm run verify` — lint+format+tests+build must pass.
- [ ] **Step 6:** Commit all UI files in one atomic commit: `git add src/views/app/facturas.ejs public/js/facturas.js public/js/ordenes.js src/views/app/ordenes.ejs; git commit -m "feat: add facturas UI with RBAC gate"`

---

### Task 7: Write + run RED→GREEN test suite

**Files:**

- Create: `src/__tests__/facturasHttp.test.js`
- Create: `src/__tests__/facturasSchema.test.js`
- Modify: none (new files)

**Interfaces:**

- Consumes: service from Task 4, routes from Task 5, seed data from Task 3, supertest app
- Produces: passing tests covering happy paths + error boundaries for each review focus item

**Steps:**

- [ ] **Step 1:** Write `facturasHttp.test.js` — 7 tests: create valid borrador, create duplicate folio→409, send borrador→pendiente_revision, approve with sufficient recibido→ok, approve exceeds recibido→400 rollback, close OC completada sin borrador→ok, close OC con borrador→400.
- [ ] **Step 2:** Write `facturasSchema.test.js` — Zod schema validation: valid factura data passes, missing concepto fails, negative cantidad fails, invalid fecha_vencimiento<fecha_emision fails.
- [ ] **Step 3:** Run `npm run verify-db` — should report 45/45 suites, 167/167 tests (includes new facturas tests).
- [ ] **Step 4:** Commit test files.

---

### Task 8: Final verification and build

**Files:**

- Run: `npm run lint`, `npm run format:check`, `npm run verify`, `npm run build:prod`

**Steps:**

- [ ] **Step 1:** Run `npm run lint` — must pass with 0 errors across all new files.
- [ ] **Step 2:** Run `npm run format:check` — must pass.
- [ ] **Step 3:** Run `npm run verify` — 16 suites/89 passed (78 DB skips) or full after seed applied.
- [ ] **Step 4:** Run `npm run build:prod` — webpack success; no new warnings.
- [ ] **Step 5:** Commit final: all changes in one branch; tag `v1.0.25`; update `src/config/nodeVersion.js` if needed.

---

## Completion marker

When Task 8 passes all checks, the plan is complete. Link for human review:

**Plan complete and saved to `docs/superpowers/plans/2026-12-14-facturas-plan.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** — I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

For this plan I recommend **Native** because tasks 1-7 are tightly coupled (migration→models→seed→service→routes→UI→tests) and a single implementer can keep the interface contracts in memory without context churn. The review focus items are explicitly tested in task 7, so a single-end reviewer can validate the whole branch at the end.
