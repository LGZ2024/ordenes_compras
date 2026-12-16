# Solicitudes de Compra (MVP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** First transactional module: purchase requests with line items, single-level approval, state history, and a "Compras" section in the UI — per the approved MVP spec.

**Architecture:** Same conventions as catalogs/RBAC: guarded migration, seeder for the2 new permissions, services own transactions/folio generation, per-route permission split (`solicitudes:gestionar` vs `solicitudes:aprobar`), server-rendered view with `requireViewPermission`, `apiFetch` UI. Existing models used as-is (`SolicitudCompra`, `ConceptoSolicitud`, `SolicitudAprobacion`, `HistorialEstado` — all exist).

**Tech Stack:** Express5, Sequelize6/Umzug, Zod4, Jest29, EJS + vanilla JS.

**Spec:** `docs/superpowers/specs/2026-12-09-solicitudes-design.md`

## Global Constraints

- No `;`, single quotes, printWidth100; lint/format green; new JS added explicitly to globs.
- No git; verification commands are checkpoints; DB tests need `RUN_DB_TESTS=1`.
- Migration: schema-exact (paranoid+audit columns, `uq_solicitudes_folio`, composite FKs `(solicitante_id, empresa_id)`→usuario_empresas and `(empresa_id, centro_costo_id)`→centros_costos, CHECKs, `tableExists` guards, `updated_at ON UPDATE`).
- `empresaScope`/`assertEmpresaAsignada` for empresa-scoped lists/forms; folio generation in transaction; `toConflict` for `uq_solicitudes_folio` →409.
- State transitions enforced server-side: edit/delete only in `pendiente_revision` (else `ConflictError`); approve/reject require `solicitudes:aprobar`.
- `public/` change → bump `CACHE_NAME` (currently `ordenes-compra-v18`); never PowerShell for text edits.
- All existing pins stay green.

## Review Focus

- **Composite-FK validation** → Task4: create with `centro_costo_id` of ANOTHER empresa →400/403; solicitante (current user) without assignment →403; pinned in HTTP tests.
- **State machine guards** → Task4: edit in `aprobada` →409; delete in `aprobada` →409; reject without `motivo_rechazo` →400; approve without `solicitudes:aprobar` →403.
- **Folio uniqueness** → Task4: rapid creates get distinct `SOL-{year}-{seq}` (pinned via two creates); DB unique →409 as backstop (simulated by pre-inserting a folio? — pin distinctness + unique constraint existence in migration pins).
- **Renglones atomicity** → Task4: create/update with invalid unidad id → whole request fails, no partial solicitud row (transaction rollback test).
- **Menu/view gating** → Task5: section "Compras" renders only with solicitudes perms; limited user sees no entry; existing section guards unaffected.

---

### Task 1: Migration —4 tables

**Files:**

- Create: `src/db/migrations/20261209000003-create-solicitudes.cjs`
- Test: `src/__tests__/solicitudesMigrations.test.js` (new)

**Interfaces:**

- Consumes: schema blocks for `solicitudes_compra`, `conceptos_solicitud`, `solicitud_aprobaciones`, `historial_estados` (FK deps: usuarios, empresas, centros_costos, unidades_medida already exist).
- Produces:4 tables exact; `down` reverse order.

- [ ] **Step 1: Failing test** (`RUN_DB_TESTS=1`):4 tables present; `uq_solicitudes_folio` exists; composite FK `(solicitante_id, empresa_id)` present (information_schema KEY_COLUMN_USAGE with REFERENCED_TABLE_NAME='usuario_empresas'); estado enum contains 'pendiente_revision'; `solicitud_aprobaciones` unique `(solicitud_id, nivel)`.
- [ ] **Step 2: FAIL → Step 3: implement** (ensure+guards pattern, CHECKs `cantidad >= 0`, `precio_estimado >= 0 OR NULL`, `nivel > 0`, ON UPDATE ALTERs for the3 timestamped tables — `historial_estados` has only `fecha` default) **→ Step 4: PASS** + `db:migrate` ×2 + lint.

---

### Task 2: Seeder — solicitudes permissions

**Files:**

- Create: `src/db/seeders/20261209000003-solicitudes.mjs`
- Test: extend `src/__tests__/catalogsSeeders.test.js` (admin count11 → **13**)

**Interfaces:**

- Produces: perms `solicitudes:gestionar`, `solicitudes:aprobar` created + granted to `admin` (idempotent findOrCreate); `down` no-op. Runner always-executes (existing `seed-db.mjs`).

- [ ] **Step 1: Failing test** — update admin-count assertion to13 (plus keep existing11-link test? replace with13) + assert both new permiso rows exist.
- [ ] **Step 2: FAIL → Step 3: implement seeder → Step 4: PASS** + `db:seed` ×2 + lint.

---

### Task 3: Associations

**Files:**

- Modify: `src/config/modelAssociations.js`
- Test: extend `src/modules/users/tests/associations.test.js`

**Interfaces:**

- Produces: `SolicitudCompra.belongsTo(Usuario as 'solicitante'/'autorizado')`, `belongsTo(Empresa as 'empresa')`, `belongsTo(CentroCosto as 'centroCosto')`, `hasMany(ConceptoSolicitud as 'conceptos' ON DELETE via FK)`, `hasMany(SolicitudAprobacion as 'aprobaciones')`, `hasMany(HistorialEstado as 'historial')` (polymorphic — no FK; skip belongsTo, history queried manually by entidad/entidad_id); `ConceptoSolicitud.belongsTo(UnidadMedida as 'unidadMedida')`, `belongsTo(SolicitudCompra as 'solicitud')`; `SolicitudAprobacion.belongsTo(Usuario as 'aprobador')`; inverse `hasMany` where useful (`Usuario.hasMany(SolicitudCompra as 'solicitudes')`).

- [ ] **Step 1: Failing test** (associations.test additions): `SolicitudCompra.associations.conceptos/solicitante/empresa` defined; `ConceptoSolicitud.associations.unidadMedida` defined.
- [ ] **Step 2: FAIL → Step 3: implement → Step 4: PASS** (full associations suite green).

---

### Task 4: API — solicitudes CRUD + approve/reject

**Files:**

- Create: `src/modules/compras/services/solicitudes.service.js`, `src/modules/compras/controllers/solicitudes.controller.js`, `src/modules/compras/routes/solicitudes.routes.js`, `src/modules/compras/validation/solicitud.schema.js` (**new module dir `src/modules/compras`** — separate from catalogs)
- Modify: `src/server/server.mjs` (mount `/api/solicitudes`)

**Interfaces:**

- Schemas: `createSolicitudSchema` { empresa_id, centro_costo_id, tipo enum('material','servicio'), descripcion min1, justificacion min1, fecha_solicitud date string, fecha_requerida optional, conceptos: array min1 of { descripcion min1, cantidad >0, unidad_medida_id optional, precio_estimado optional ≥0 } }; `updateSolicitudSchema` same but all optional + refine ≥1 key (estado/folio/solicitante NOT accepted); `rechazarSchema` { motivo_rechazo min1 }.
- Service functions (all take `userId`):
  - `listSolicitudes(query, userId)` → `empresaScope` + filters `estado`, search on `folio`/`descripcion`; include `solicitante {id,usuario,nombre_completo}`, `empresa {id,nombre}`, `centroCosto {id,clave,nombre}`; `{rows,count,page,limit}`
  - `getSolicitud(id, userId)` → + `conceptos` (with `unidadMedida`), `aprobaciones` (with `aprobador`), manual `historial` query (`entidad='solicitud', entidad_id=id` order fecha desc); NotFound; scope check via `assertEmpresaAsignada(solicitud.empresa_id)`
  - `createSolicitud(data, userId)` → transaction: assert empresa of CURRENT user; validate centro belongs to `data.empresa_id` (`CentroCosto.findOne({id, empresa_id})` else `ValidationError('El centro de costo no pertenece a esa empresa')`); generate folio `SOL-{year}-{seq}` (count+1 inside transaction, retry once on unique violation → `ConflictError`); create solicitud with `solicitante_id: userId, estado: 'pendiente_revision'`; bulkCreate conceptos; insert historial `{entidad:'solicitud', entidad_id, estado_nuevo:'pendiente_revision', usuario_id: userId}`; return `getSolicitud`
  - `updateSolicitud(id, data, userId)` → only when `estado==='pendiente_revision'` else `ConflictError('Solo se puede editar una solicitud pendiente de revisión')`; scope check; validate centro if changed; replace conceptos (destroy+bulkCreate) in same transaction; historial NOT written (state unchanged); return get
  - `deleteSolicitud(id, userId)` → only `pendiente_revision` else ConflictError; scope check; `destroy()` (paranoid soft); return
  - `aprobarSolicitud(id, userId)` → estado must be `pendiente_revision` else Conflict; transaction: set `estado:'aprobada', autorizado_por:userId, fecha_autorizacion:new Date()`; upsert `SolicitudAprobacion {solicitud_id, nivel:1, aprobador_id:userId, estado:'aprobada', fecha_decision}`; historial `{estado_anterior:'pendiente_revision', estado_nuevo:'aprobada'}`; return get
  - `rechazarSolicitud(id, userId, motivo)` → same guards; `estado:'rechazada', autorizado_por, fecha_autorizacion, motivo_rechazo:motivo`; aprobacion estado `'rechazada'`; historial
- Routes (`solicitudes.routes.js`): `router.use(authenticate, loadActiveUser)`; list/get/create/update/delete → `requirePermission('solicitudes:gestionar')`; `POST /:id/aprobar`, `POST /:id/rechazar` → `requirePermission('solicitudes:aprobar')` + `validateSchema(rechazarSchema)` on rechazar; register `/:id/aprobar` before `/:id` patterns (Express matches by path shape — `/:id` won't swallow `/:id/aprobar`, but register literal first anyway).
- Mount: `app.use('/api/solicitudes', solicitudesRouter)`.

- [ ] **Step 1: Failing tests** (`src/__tests__/solicitudesHttp.test.js`, fixtures: admin(13 perms, empresa A + centro A), solicitante (solicitudes:gestionar, empresa A), aprobador (solicitudes:aprobar only, empresa A), limited (0), foreign (solicitudes:gestionar, empresa B + centro B)):
  1. limited → list403; solicitante → list200
  2. create happy: conceptos ×2 →201, `folio` matches `/^SOL-\d{4}-\d{4}$/`, estado `pendiente_revision`, conceptos length2, historial has1 entry
  3. create with centro of empresa B →400; create without assignment →403 (foreign user uses centro A →400; solicitante with no empresa → use `none` fixture →403)
  4. create with empty conceptos →400 (Zod)
  5. edit in pendiente →200 (conceptos replaced: send1 → get shows1); edit after approve →409; delete after approve →409; delete in pendiente →200 (soft)
  6. aprobar without perm →403 (solicitante tries); aprobador aprobar →200, estado `aprobada`, aprobaciones has nivel1, historial entry; rechazar without motivo →400; second approve →409 (not pendiente)
  7. folio distinct: second create → different folio
- [ ] **Step 2: FAIL → Step 3: implement → Step 4: PASS** + lint + regression (full suite later).

---

### Task 5: UI — vista Solicitudes + sección Compras

**Files:**

- Create: `src/views/app/solicitudes.ejs`, `public/js/solicitudes.js`
- Modify: `src/views/partials/sidebar.ejs` (new `<li class="nav-section">Compras</li>` guarded by OR of solicitudes perms + entry fa-shopping-cart), `src/server/viewRoutes.js` (`viewRoute('/app/solicitudes', 'solicitudes:gestionar', 'app/solicitudes')`), `src/views/app/landing.ejs` (link), `package.json` (globs +1), `public/service-worker.js` (bump v18→v19)
- Test: extend `src/__tests__/appViews.test.js` + `src/__tests__/catalogsViews.test.js`? → use new pins in `appViews.test.js`

**Interfaces:**

- View: toolbar (search folio, filter estado, **Nueva solicitud**), table (folio, fecha, solicitante, empresa, centro, estado badge, acciones: Ver/Eliminar), dialog form (empresa select from `/api/empresas/opciones`, centro select — **needs `/api/centros-costos/opciones`** (empresa-scoped, guarded `requireAnyPermission(['solicitudes:gestionar','centros_costos:gestionar'])`, filtered by empresa_id query + assignment), tipo, fechas, descripción, justificación + **conceptos grill** (add/remove rows client-side: descripción, cantidad, unidad select from `/api/unidades-medida/opciones`, precio), detail dialog (read-only fields + renglones + historial + Aprobar/Rechazar buttons when permiso `solicitudes:aprobar` — detect via `/me` perms? Simpler: server passes `viewPermisos` already to the view — EJS can render buttons conditionally `viewPermisos.includes('solicitudes:aprobar')`).
- `centros-costos/opciones` route: new in `centros.routes.js` (before `/:id`), `requireAnyPermission(['solicitudes:gestionar','centros_costos:gestionar'])`, query `?empresa_id=` validated with `empresaScope`.
- JS: list/detail/create/update (conceptos rows)/aprobar/rechazar (prompt motivo)/delete — all `apiFetch`.

- [ ] **Step 1: Failing tests** — appViews pins: `solicitudes.ejs` contains `data-view="solicitudes-view"`, `<tbody></tbody>`, `empty-state`, `viewPermisos.includes('solicitudes:aprobar')`; `sidebar.ejs` contains `Compras` + `fa-shopping-cart` + `'/app/solicitudes'`; `viewRoutes.js` has `'/app/solicitudes'`; `solicitudes.js` contains `/api/solicitudes` + `estado` + `conceptos`; `package.json` contains `public/js/solicitudes.js`. HTTP: admin(13) landing contains `Compras` + `/app/solicitudes`; limited user → no such href; `GET /app/solicitudes` permitted →200 marker, limited →302.
- [ ] **Step 2: FAIL → Step 3: implement → Step 4: PASS** + lint/format.

---

### Task 6: Full verification + live smoke

- [ ] **Step 1: Full verification**

```bash
npm run db:migrate
npm run db:seed
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format:check
```

Expected: all green (117+ new), migrate/seed idempotent (admin=13).

- [ ] **Step 2: Live browser checks** (evaluate-based): sidebar shows Compras section; `/app/solicitudes` loads; create solicitud via UI (empresa Demo + centro — needs a centro fixture: create via API/DB first if none); aprobar flow via UI buttons; console clean.

- [ ] **Step 3: Ledger** → `.superpowers/sdd/2026-12-09-solicitudes/progress.md` (completion + rulings).

---

## Self-Review Notes

- Spec coverage: migration (T1), perms (T2), associations (T3), API+state machine+folio+historial (T4), UI+Compras section+centros opciones (T5), acceptance (T6). Non-goals untouched (no documentos, no multi-nivel, no post-cotización states).
- Type consistency: `solicitudes:gestionar`/`solicitudes:aprobar` identical across seeder/routes/viewRoutes/sidebar/EJS; `empresaScope(userId, empresa_id)` shared; folio format fixed in T4 and asserted in test; `current` pattern from viewRoutes reused.
- Review Focus pins: composite-FK/state/folio/atomicity all in Task4 HTTP tests; menu gating in Task5 appViews.
- Proportion: service state-machine bodies specified (subtle); UI JS follows established per-view pattern by reference; test code only for behavior edges.
