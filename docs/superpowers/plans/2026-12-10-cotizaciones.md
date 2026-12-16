# Cotizaciones Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Capture supplier quotes against approved purchase requests, derive totals server-side, and select a winning quote — the second link of the purchase chain.

**Architecture:** Same conventions as solicitudes: guarded migration (incl. generated column + DB-enforced single-selection), seeder for2 permissions (admin→15), services in `src/modules/compras` owning all state transitions and math, per-route permission split (`cotizaciones:gestionar` vs `cotizaciones:seleccionar`), view under the existing Compras section with `apiFetch` UI.

**Tech Stack:** Express5, Sequelize6/Umzug, Zod4, Jest29, EJS + vanilla JS.

**Spec:** `docs/superpowers/specs/2026-12-10-cotizaciones-design.md`

## Global Constraints

- No `;`, single quotes, printWidth100; lint/format green; new JS added explicitly to globs.
- No git; verification commands are checkpoints; DB tests need `RUN_DB_TESTS=1`.
- Migration: schema-exact — **generated column** `cotizacion_seleccionada_solicitud` (raw `ALTER ... GENERATED ALWAYS AS (...) STORED` after createTable), composite self-FK `(cotizacion_anterior_id, solicitud_id, proveedor_id)`, unique `uq_cotizacion_seleccionada_solicitud`, all CHECKs (totals, version, moneda, numbers), `tableExists` guards, ON UPDATE.
- **Server derives all totals** (`subtotal` = Σ conceptos.total, `impuestos`/`retenciones` = Σ lines, `total = subtotal+impuestos−retenciones`; per-concepto `total = ROUND(cantidad×precio+impuestos−retenciones,4)`; per-impuesto `importe` by tipo_factor) — client never sends totals.
- State machine: create→`borrador`; first cotización moves solicitud→`en_cotizacion`; `seleccionar` only from `borrador|recibida`: previous `seleccionada`→`rechazada`, this→`seleccionada`, solicitud→`proveedor_seleccionado`; `rechazar` from `borrador|recibida`; edit/delete only `borrador`; violations →409; all with `cotizaciones:seleccionar` for decisions.
- Scope: cotización belongs to solicitud → `assertEmpresaAsignada(solicitud.empresa_id, userId)` on every path; `empresaScope` not needed directly (solicitudes/opciones filters by assigned empresas).
- `public/` change → bump `CACHE_NAME` (currently `ordenes-compra-v19`); never PowerShell for text.
- All existing pins stay green.

## Review Focus

- **DB-enforced single selection** → Task1 pin: inserting a second `seleccionada` row for the same solicitud raises unique violation (raw insert test); app path (Task4) must preempt by demoting previous to `rechazada`.
- **Math integrity** → Task4: create with client-sent bogus totals (`total: 999999`) → response carries server-derived values matching CHECKs; impuesto `tasa` importe = `ROUND(base×tasa/100,4)`; mismatched `tipo_factor`/`tasa_cuota` →400.
- **State guards** → Task4: edit/delete outside `borrador` →409; seleccionar twice →409; seleccionar without `cotizaciones:seleccionar` →403; solicitud state transitions verified (`en_cotizacion` after first create, `proveedor_seleccionado` after select).
- **Cross-permission opciones** → Task4: user with only `cotizaciones:gestionar` can read `/api/solicitudes/opciones` and `/api/proveedores/opciones` (any-of), gets only assigned empresas' solicitudes.
- **Menu/view gating** → Task5: Compras section gains `fa-exchange` entry with `cotizaciones:gestionar`; limited user sees none; existing menu tests stay green.

---

### Task 1: Migration —3 tables

**Files:**

- Create: `src/db/migrations/20261210000000-create-cotizaciones.cjs`
- Test: `src/__tests__/cotizacionesMigrations.test.js` (new)

**Interfaces:**

- Produces: `cotizaciones` (generated column + composite self-FK + uniques + CHECKs), `conceptos_cotizacion` (arithmetic CHECK), `conceptos_cotizacion_impuestos` (math CHECKs, CASCADE); `down` reverse.

- [x] **Step 1: Failing test** (`RUN_DB_TESTS=1`):
      -3 tables present.
  - Generated column: insert a row with estado `seleccionada` → `cotizacion_seleccionada_solicitud` auto-fills (`SELECT` after insert); then a second seleccionada for same solicitud → query throws (unique) — do this with raw `sequelize.query` inserts using minimal valid rows (solicitud/proveedor fixtures created via models).
  - CHECKs count ≥10 across the3 tables; `uq_cotizacion_seleccionada_solicitud` exists.
- [x] **Step 2: FAIL → Step 3: implement** (createTable without generated col → raw `ALTER TABLE ADD COLUMN ... GENERATED ALWAYS AS (...) STORED` guarded by information_schema COLUMN check; composite FKs via `addConstraint`; CHECKs guarded like previous migrations; ON UPDATE on3 timestamped tables) **→ Step 4: PASS** + `db:migrate` ×2 + lint.

---

### Task 2: Seeder — cotizaciones permissions

**Files:**

- Create: `src/db/seeders/20261210000000-cotizaciones.mjs`
- Test: update `src/modules/users/tests/seeders.test.js` (13→**15**) + `src/__tests__/catalogsSeeders.test.js` (13→15)

**Interfaces:**

- Produces: perms `cotizaciones:gestionar`, `cotizaciones:seleccionar` created + granted to admin (same pattern as solicitudes seeder).

- [x] **Step 1: Failing tests** (both counts13≠15) → **FAIL → Step 2: implement seeder → Step 3: PASS** + `db:seed` ×2 + lint.

---

### Task 3: Associations

**Files:**

- Modify: `src/config/modelAssociations.js`
- Test: extend `src/modules/users/tests/associations.test.js`

**Interfaces:**

- Produces: `Cotizacion.belongsTo(SolicitudCompra as 'solicitud')`, `belongsTo(Proveedor as 'proveedor')`, `belongsTo(CondicionPago as 'condicionPago')`, `belongsTo(Cotizacion as 'cotizacionAnterior' FK cotizacion_anterior_id)`, `hasMany(Cotizacion as 'cotizacionesHijas')`, `hasMany(ConceptoCotizacion as 'conceptos')`; `ConceptoCotizacion.belongsTo(Cotizacion as 'cotizacion')`, `belongsTo(ConceptoSolicitud as 'conceptoSolicitud')`, `belongsTo(UnidadMedida as 'unidadMedida')`, `hasMany(ConceptoCotizacionImpuesto as 'impuestos')`; `ConceptoCotizacionImpuesto.belongsTo(ConceptoCotizacion as 'conceptoCotizacion')` + inverse hasMany where useful.

- [x] **Step 1: Failing test** (aliases on Cotizacion/ConceptoCotizacion/Impuesto) → **FAIL → implement → PASS**.

---

### Task 4: API — cotizaciones + opciones

**Files:**

- Create: `src/modules/compras/services/cotizaciones.service.js`, `src/modules/compras/controllers/cotizaciones.controller.js`, `src/modules/compras/routes/cotizaciones.routes.js`, extend `src/modules/compras/validation/solicitud.schema.js` (cotizacion schemas) — or new `cotizacion.schema.js`
- Modify: `src/modules/compras/services/solicitudes.service.js` (add `solicitudesOpciones(userId)`), `src/modules/catalogs/routes/proveedores.routes.js` (add `/opciones` with any-of), `src/server/server.mjs` (mount `/api/cotizaciones`)
- Test: `src/__tests__/cotizacionesHttp.test.js` (new)

**Interfaces:**

- Schemas: `createCotizacionSchema` { solicitud_id, proveedor_id, numero_cotizacion?, fecha_cotizacion?, fecha_vigencia?, dias_entrega?, condicion_pago_id?, moneda? (default MXN), tipo_cambio_mxn? (server forces1 if MXN), conceptos: array min1 of { concepto_solicitud_id?, descripcion, cantidad>0, precio_unitario≥0, impuestos?: array of { codigo_impuesto, tipo_factor enum, tasa_cuota?≥0, base≥0 } } }; `updateCotizacionSchema` = same partial with conceptos optional + ≥1 key (no estado/solicitud/proveedor editable); `rechazarCotizacionSchema`? — no motivo column → **no body needed** (rechazar without body).
- Service (all take `userId`):
  - `listCotizaciones(query, userId)` → filters `estado`, `solicitud_id`, search `numero_cotizacion`/`proveedor` name via join; scope: only cotizaciones whose solicitud.empresa_id ∈ assigned (subquery/where solicitud_id IN (select from solicitudes where empresa_id in ids)); include solicitud {folio, estado}, proveedor {razon_social}, condicionPago; `{rows,count,page,limit}`
  - `getCotizacion(id, userId)` → + conceptos (unidadMedida, impuestos, conceptoSolicitud {descripcion}); assert via its solicitud's empresa
  - `createCotizacion(data, userId)` → transaction: solicitud must exist + `assertEmpresaAsignada(solicitud.empresa_id)` + estado ∈ (`aprobada`,`en_cotizacion`) else ValidationError; proveedor exists; derive per-concepto total (ROUND) and impuesto importe (tasa/cuota/exento rules — invalid combos → ValidationError); insert conceptos+impuestos; compute cotizacion totals; create cotizacion (estado `borrador`, tipo_cambio forced1 if moneda MXN else data or default? schema: tipo_cambio_mxn NOT NULL no default — if moneda MXN →1; else require `tipo_cambio_mxn`>0 in Zod conditional); if solicitud still `aprobada` → update solicitud → `en_cotizacion` + historial (`entidad='solicitud'`); historial `entidad='cotizacion'` create; return getCotizacion
  - `updateCotizacion(id, data, userId)` → only `borrador` else Conflict; same derivations on replaced conceptos (destroy force + bulk + impuestos); recompute totals; historial NOT (no state change)
  - `deleteCotizacion(id, userId)` → only `borrador`; soft-delete; if it was the ONLY cotizacion moving solicitud... (only first create moves state — deleting last doesn't revert solicitud; leave `en_cotizacion` — acceptable MVP, document)
  - `seleccionarCotizacion(id, userId)` → perm checked at route; estado ∈ (`borrador`,`recibida`) else Conflict; transaction: demote any `seleccionada` of same solicitud → `rechazada`; this → `seleccionada`; solicitud → `proveedor_seleccionado` + historial solicitud; historial cotizacion; return
  - `rechazarCotizacion(id, userId)` → estado ∈ (`borrador`,`recibida`) else Conflict; → `rechazada`; historial
- Opciones:
  - `GET /api/solicitudes/opciones` (in solicitudes routes, `requireAnyPermission(['cotizaciones:gestionar','solicitudes:gestionar'])`): estado IN (`aprobada`,`en_cotizacion`) + assigned empresas → `[{id, folio, fecha_solicitud, empresa:{nombre}, estado, conceptos:[{id, descripcion, cantidad, unidad_medida_id, unidad, precio_estimado}]}]`
  - `GET /api/proveedores/opciones` (proveedores routes, `requireAnyPermission(['cotizaciones:gestionar','proveedores:gestionar'])`): active proveedores → `[{id, razon_social, nombre_comercial}]`
- Routes: list/get/create/update/delete → `cotizaciones:gestionar`; `POST /:id/seleccionar`, `POST /:id/rechazar` → `cotizaciones:seleccionar`; mount `/api/cotizaciones`.

- [x] **Step 1: Failing tests** (`cotizacionesHttp.test.js`: fixtures admin(15), cotizador(cotizaciones:gestionar, empresa A), seleccionador(cotizaciones:seleccionar only, A), limited, foreign(B)):
  1. permission matrix (403s) + happy create: totals derived (send `total:999999` → response total correct =Σ; concepto total ROUND correct; impuesto tasa importe correct), solicitud → `en_cotizacion`, historial entries exist
  2. invalid impuesto combo (tasa without tasa_cuota) →400; moneda MXN with tipo_cambio≠1 → forced1 in response (or400 — pick: server forces1)
  3. create for solicitud in `pendiente_revision` →400; cross-empresa solicitud →403
  4. update outside borrador →409; delete outside borrador →409
  5. seleccionar without perm →403; with perm →200: estado `seleccionada`, previous selected demoted to `rechazada` (create2 quotes first), solicitud → `proveedor_seleccionado`; second seleccionar →409; rechazar → `rechazada`
  6. `/api/solicitudes/opciones` with only cotizaciones:gestionar →200 + includes conceptos; foreign empresa's solicitudes absent; `/api/proveedores/opciones` →200
- [x] **Step 2: FAIL → Step 3: implement → Step 4: PASS** + lint + full regression (solicitudesHttp etc.).

---

### Task 5: Vista — Cotizaciones + entrada en Compras

**Files:**

- Create: `src/views/app/cotizaciones.ejs`, `public/js/cotizaciones.js`
- Modify: `src/views/partials/sidebar.ejs` (entry `fa-exchange` under Compras, guarded `cotizaciones:gestionar`), `src/server/viewRoutes.js` (`viewRoute('/app/cotizaciones', 'cotizaciones:gestionar', 'app/cotizaciones')`), `src/views/app/landing.ejs` (link), `package.json` (globs +1), `public/service-worker.js` (bump v19→v20)
- Test: extend `src/__tests__/appViews.test.js`

**Interfaces:**

- View: toolbar (search, estado filter, **Nueva cotización**), table (número/versión, solicitud folio, proveedor, total, estado, acciones Ver), empty state, pagination; **create dialog**: select solicitud (from `/api/solicitudes/opciones`, on change shows its renglones read-only + pre-fills conceptos grill), select proveedor (`/api/proveedores/opciones`), datos (numero, fechas, días, condición pago select from `/api/condiciones-pago/opciones`, moneda), grill renglones (descripcion, cantidad, precio, impuestos sub-rows: código/tipo/factor/tasa/base) — **totals display computed live client-side for UX only** (server re-derives); **detail dialog**: read-only + botones Seleccionar/Rechazar when `viewPermisos.includes('cotizaciones:seleccionar')` + estado allows.
- Pins: `cotizaciones.ejs` → `data-view="cotizaciones-view"`, `<tbody></tbody>`, `empty-state`, `cotizaciones:seleccionar`; `cotizaciones.js` → `/api/cotizaciones`, `/api/solicitudes/opciones`, `/api/proveedores/opciones`, `seleccionar`; sidebar → `fa-exchange` + `/app/cotizaciones`; viewRoutes →13 `viewRoute(`; package.json → `public/js/cotizaciones.js`. HTTP: admin landing contains `/app/cotizaciones`; limited lacks it; `GET /app/cotizaciones` admin200 marker, limited302; ALL_PERMS fixture +=2 (→15).

- [x] **Step 1: Failing pins/tests → Step 2: FAIL → Step 3: implement → Step 4: PASS** + lint/format.

---

### Task 6: Full verification + live smoke

- [x] **Step 1: Full verification** — `npm run db:migrate`, `npm run db:seed`, `npm test`, `RUN_DB_TESTS=1` full suite, `npm run lint`, `npm run format:check` (all green, migrate/seed idempotent, admin=15).
- [x] **Step 2: Live browser** (evaluate-based): Compras section shows2 entries (Solicitudes, Cotizaciones); `/app/cotizaciones` loads; create cotizacion flow via UI (needs an `aprobada` solicitud — create via API/UI first if none); seleccionar flow; console clean.
- [x] **Step 3: Ledger** → `.superpowers/sdd/2026-12-10-cotizaciones/progress.md`.

---

## Self-Review Notes

- Spec coverage: migration+generated col (T1), perms (T2), associations (T3), full API+math+state machine+opciones (T4), UI+menu (T5), acceptance (T6). Non-goals untouched (no versionado, no adjuntos, no triggers).
- Type consistency: permission strings `cotizaciones:gestionar|seleccionar` identical across seeder/routes/viewRoutes/sidebar/EJS; `solicitudes/opciones` & `proveedores/opciones` paths fixed in T4 and consumed by T5 JS; folio/solicitud status names match solicitudes enum.
- Review Focus pins: DB single-selection (T1), math derivations (T4), state guards (T4), cross-permission opciones (T4), menu gating (T5).
- Proportion: service math/state specified in detail (subtle); UI follows established per-view pattern by reference; test code only at behavior edges.
