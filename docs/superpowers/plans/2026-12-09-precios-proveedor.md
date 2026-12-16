# Precios por Proveedor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the2 price-list junctions (`proveedor_productos`, `proveedor_servicios`) end-to-end: migration, nested API under proveedores, productos/servicios `/opciones` with any-of guards, and a Precios dialog inside the Proveedores view.

**Architecture:** Same conventions as the catalogs module: guarded Umzug migration, services own validation/transactions, thin controllers, Zod schemas with `.nullable()`, per-route `requirePermission('proveedores:gestionar')`, UI via `apiFetch` in the existing `proveedores.js`. New reference-data endpoints reuse `requireAnyPermission` + `empresaIdsDeUsuario`.

**Tech Stack:** Express5, Sequelize6/Umzug, Zod4, Jest29, EJS + vanilla JS.

**Spec:** `docs/superpowers/specs/2026-12-09-precios-proveedor-design.md`

## Global Constraints

- No `;`, single quotes, printWidth100; lint/format green — any new JS file added explicitly to globs (none expected: UI stays in `public/js/proveedores.js`).
- No git; verification commands are checkpoints; DB tests need `RUN_DB_TESTS=1`.
- Migration: `tableExists` guards, CHECKs from schema, `updated_at ... ON UPDATE CURRENT_TIMESTAMP`, composite PKs exactly `(proveedor_id, producto_id)` / `(proveedor_id, servicio_id)`.
- `apiFetch` only in views; `.nullable()` on optional Zod fields; never edit text files with PowerShell (use edit/write or Node).
- `public/` change → bump `CACHE_NAME` (currently `ordenes-compra-v16`).
- All existing pins (appViews ~28, catalogsViews, catalogsHttp) must stay green.

## Review Focus

- **Enforcement on price rows** → pinned in Task2: adding a producto whose `empresa_id` is NOT assigned →403; unassigned user add →403; `/api/productos/opciones` for unassigned →`[]`.
- **Permission matrix** → Task2: `proveedores:gestionar` alone can CRUD price rows AND read `/api/productos/opciones` (any-of), while a user with neither →403 on both.
- **Composite PK duplicates** → Task2: same (proveedor, producto) twice →409 not500.
- **CHECKs enforced** → Task2: `precio_unitario: -1` →400 (Zod) — schema CHECK is the backstop.
- **Existing proveedores flow unbroken** → Task3 pins: proveedores view/JS pins from catalogsViews stay green; Precios button additive only.

---

### Task 1: Migration — the2 junction tables

**Files:**

- Create: `src/db/migrations/20261209000002-create-proveedor-precios.cjs`
- Test: `src/__tests__/preciosMigrations.test.js` (new)

**Interfaces:**

- Consumes: schema blocks for `proveedor_productos`/`proveedor_servicios` (FK order: proveedores/productos/servicios/monedas already exist).
- Produces: both tables with exact columns/CHECKs/composite PKs/ON UPDATE; `down` drops in reverse.

- [ ] **Step 1: Failing test** (`RUN_DB_TESTS=1` gated):

```js
it('creates both price junction tables', async () => {
  const tables = await sequelize.getQueryInterface().showAllTables()
  expect(tables).toEqual(expect.arrayContaining(['proveedor_productos', 'proveedor_servicios']))
})
it('keeps composite PKs and checks', async () => {
  const [pk] = await sequelize.query(
    "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedor_productos' AND COLUMN_NAME IN ('proveedor_id','producto_id') AND CONSTRAINT_NAME = 'PRIMARY'"
  )
  expect(Number(pk[0].n)).toBe(2)
  const [checks] = await sequelize.query(
    "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME IN ('proveedor_productos','proveedor_servicios') AND CHECK_CLAUSE LIKE '%>=%'"
  )
  expect(Number(checks[0].n)).toBeGreaterThanOrEqual(5)
})
```

- [ ] **Step 2: Run → FAIL.**

- [ ] **Step 3: Implement** the migration (pattern `20261209000000-create-catalogs.cjs`: `ensure` + `tableExists`, `DataTypes` import, CHECKs via guarded `ADD CONSTRAINT` with information_schema existence check, ON UPDATE ALTER loop for both tables, reverse `down`).

- [ ] **Step 4: PASS** + `npm run db:migrate` ×2 + lint.

---

### Task 2: API — nested price CRUD + productos/servicios opciones

**Files:**

- Create: `src/modules/catalogs/services/precios.service.js` (both resources, shared shape), `src/modules/catalogs/controllers/precios.controller.js`, `src/modules/catalogs/routes/precios.routes.js`, extend `src/modules/catalogs/validation/catalog.schema.js` (`createProveedorProductoSchema`, `updateProveedorProductoSchema`, `createProveedorServicioSchema`, `updateProveedorServicioSchema`), `src/modules/catalogs/services/referencias.service.js` (`productosOpciones(userId)`, `serviciosOpciones(userId)` — filtered by `empresaIdsDeUsuario`)
- Modify: `src/modules/catalogs/routes/productos.routes.js` + `servicios.routes.js` (add `GET /opciones` with `requireAnyPermission(['proveedores:gestionar','productos:gestionar'])` / `([..., 'servicios:gestionar'])` BEFORE `/:id`), `src/server/server.mjs` (mount `/api/proveedores/:id` — extend existing proveedores mount with the nested router)
- Test: `src/__tests__/preciosHttp.test.js` (new)

**Interfaces:**

- Produces:
  - `GET /api/proveedores/:id/productos` → `{ data: [{ producto_id, codigo_producto_proveedor, precio_unitario, moneda, dias_entrega, cantidad_minima, activo, producto: {id,nombre,sku,empresa_id} }] }` (rows for that proveedor, include producto)
  - `POST /api/proveedores/:id/productos` body `{ producto_id, codigo_producto_proveedor?, precio_unitario?, moneda?, dias_entrega?, cantidad_minima? }` →201; validates: producto exists, `assertEmpresaAsignada(producto.empresa_id, userId)`, unique pair →409
  - `PATCH /api/proveedores/:id/productos/:productoId` →200 (precio/codigo/días/cantidad/moneda/activo; `producto_id` not editable)
  - `DELETE .../:productoId` → `activo=false` →200
  - Same four for `/servicios`
  - `GET /api/productos/opciones` → `[{id, sku, nombre}]` (assigned empresas only; `[]` unassigned); `GET /api/servicios/opciones` → `[{id, codigo, nombre}]`
- Route permission: all proveedores-nested routes `requirePermission('proveedores:gestionar')`; opciones any-of as above.

- [ ] **Step 1: Failing tests** (`preciosHttp.test.js`, pattern `catalogsHttp.test.js`: fixtures admin(11)+userB(productos only, empresa B)+none):
  1. limited user (0 perms) → GET price rows403; POST403
  2. admin (empresa A): POST producto A row →201; duplicate same producto →409; GET list shows1 row with `producto.nombre`
  3. admin tries to add producto of empresa B (create fixture producto B via direct model) →403
  4. none (unassigned): POST →403; `/api/productos/opciones` →`[]`
  5. userB: `/api/productos/opciones` →200 (has productos:gestionar); admin without... admin has both — use a `prov-only` fixture (proveedores:gestionar only) → `/api/productos/opciones` →200 (any-of), `/api/servicios/opciones` →403 (needs productos OR servicios — prov-only lacks both!) wait: servicios opciones guard = anyOf(proveedores, productos)? Spec: servicios guard = anyOf(['proveedores:gestionar','servicios:gestionar'])? Design doc says "servicios idem" (consumer rule): consumers of servicios opciones = proveedores view → anyOf(proveedores, servicios). So prov-only → servicios/opciones200 too. Fix the test: prov-only → both opciones200; userB (productos only) → productos/opciones200, servicios/opciones... productos-only user isn't a consumer of servicios opciones →403. Set: guard productos = anyOf(proveedores, productos); guard servicios = anyOf(proveedores, servicios).
  6. `precio_unitario: -1` →400
  7. PATCH precio →200; DELETE → row `activo=false`
- [ ] **Step 2: FAIL → Step 3: implement → Step 4: PASS** + lint + full `catalogsHttp` regression.

---

### Task 3: UI — Precios dialog in Proveedores

**Files:**

- Modify: `src/views/app/proveedores.ejs` (action button `data-precios` + second dialog `#precios-dialog` with row table + form), `public/js/proveedores.js` (open/load/add/edit/deactivate price rows; populate producto select from `/api/productos/opciones` with label `sku — nombre`), `public/service-worker.js` (bump `v16`→`v17`)
- Test: extend `src/__tests__/catalogsViews.test.js`

**Interfaces:**

- Consumes: `apiFetch`, Task2 endpoints; proveedores table gains a third button per row.
- Produces pins:
  - `proveedores.ejs` contains `precios-dialog` and `data-precios`
  - `proveedores.js` contains `/api/proveedores/` + `/productos` (nested), `precio_unitario`, `/api/productos/opciones`
  - existing proveedores pins (data-view, empty-state, etc.) unchanged

- [ ] **Step 1: Failing pins → Step 2: FAIL → Step 3: implement (dialog markup + JS flows + SW bump) → Step 4: PASS** + lint/format.

---

### Task 4: Full verification + smoke

- [ ] **Step 1: Browser live check** (evaluate-based per stale-screenshot MCP): proveedores view loads, open Precios dialog (rows empty state), add row via UI for a seeded producto (manual: create producto fixture first via API or UI), confirm row appears; console clean.
- [ ] **Step 2: Full verification**

```bash
npm run db:migrate
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format:check
```

Expected: all green (113+ new tests), migrate idempotent.

- [ ] **Step 3: Ledger** → `.superpowers/sdd/2026-12-09-precios-proveedor/progress.md`.

---

## Self-Review Notes

- Spec coverage: migration (T1), API+opciones+enforcement (T2), UI (T3), acceptance (T4). Non-goals untouched (no cotizaciones, no mass UI, no price history).
- Type consistency: nested path segments `/productos`/`/servicios` + `:productoId`/`:servicioId` fixed in T2 and consumed by T3 JS; `requireAnyPermission` names consistent with spec table; `empresaIdsDeUsuario` reused (no new scoping helper).
- Review Focus pins all land in Task2 (behavioral) / Task3 (content) / existing-catalogsHttp (regression).
- Proportion: service/controller bodies follow the catalogs pattern by reference; test code only where behavior is subtle (enforcement matrix, any-of,409).
