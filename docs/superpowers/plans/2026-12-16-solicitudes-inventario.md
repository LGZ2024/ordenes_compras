# Solicitudes internas de inventario (Flujo B) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Solicitudes internas de consumo/traspaso aprobadas, despachadas y recibidas con movimientos enlazados por detalle, sin tocar el flujo A ya operativo.

**Architecture:** Migración crea 2 tablas del dump + FK movimiento→detalle. Servicio nuevo con transiciones espejo del dump (lock, folio por empresa con retry, historial), reutilizando `descontarExistenciaEnTx`/`sumarExistencia` de A. Vista separada con dialogs por acción.

**Tech Stack:** Node ESM, Express 5, Sequelize/MySQL, Jest ESM, EJS + JS vanilla.

**Spec:** `docs/superpowers/specs/2026-12-16-solicitudes-inventario-design.md`

## Global Constraints

- Centro **único** (decisión usuario): consumo exige centro y prohíbe destino; traspaso exige destino ≠ origen y prohíbe centro. Sin tabla de distribuciones (extensión futura).
- Permisos: crear/ver `inventario:solicitar`; aprobar/rechazar/despachar/recibir/cancelar `inventario:gestionar`. Admin recibe ambos (seeder).
- Sin update/delete de solicitudes ni detalle tras crear. Sin costo valuado (null) en surtido/recepción.
- Migraciones guarded ×2 corridas; suite DB serial `-w 1`; commits por tarea; push final; SW → v46 en T3.

## Review Focus

1. **Despacho parcial atómico con una línea sin saldo**: ninguna línea descuenta (rollback). PIN: test T2 (2 detalles, 2º sin saldo → 409 y existencia del 1º intacta).
2. **Doble despacho / doble recepción**: segundo intento mismo detalle → 409 por estado (único DB como red). PIN: tests T2 transición inválida.
3. **Traspaso A→B con recepción menor a surtido**: destino suma solo lo recibido; origen ya descontó todo lo surtido. PIN: test T2 (origen −10, destino +7, estado completada_parcial).
4. **Consumo cruzando empresa por manipulación API**: almacén/producto/centro de otra empresa → 400/403, cero movimientos. PIN: tests T2.
5. **Folio duplicado concurrente por empresa**: retry genera folio distinto sin perder la solicitud. PIN: patrón spy unique de solicitudesHttp adaptado o al menos test correlativo secuencial 2 solicitudes misma empresa (folivos consecutivos).

---

### Task 1: Migración solicitudes_inventario + FK movimiento + asociaciones

**Files:**
- Create: `src/db/migrations/20261216700000-create-solicitudes-inventario.cjs`
- Modify: `src/config/modelAssociations.js` (imports Sol pins + bloque asociaciones)
- Test: extender `src/__tests__/inventarioMigrations.test.js`

**Interfaces:**
- Consumes: tablas de MVP/salidas ya migradas.
- Produces: tablas con FKs/CHECK del dump (spec §1), FK `fk_movinv_solicitud_detalle` en movimientos, asociaciones: header hasMany `detalles`; detalle belongsTo `solicitud`/`producto`; movimiento belongsTo detalle as `solicitudDetalle`; aliases usuario origen/destino/centro de header (`almacenOrigen`, `almacenDestino`, `centroCosto`, `solicitante`, `decididoPor`, `despachadoPor`, `recibidoPor`).

- [ ] **Step 1: Test RED** — tablas existen; CHECK tipo rechaza insert crudo traspaso con centro (try/catch Sequelize error) o `information_schema.CHECK_CONSTRAINTS` ≥1 en header; FK movimiento→detalle presente. Correr DB → FAIL.
- [ ] **Step 2: Migración guarded** espejo dump § crear tablas + FK detalle; `down` fail-closed.
- [ ] **Step 3: Asociaciones** según Interfaces; `node --check` modelo asoc.
- [ ] **Step 4: Migrar ×2 + PASS. Commit** — `feat(db): tablas de solicitudes internas de inventario`.

### Task 2: Servicio + rutas solicitudes internas

**Files:**
- Create: `src/modules/inventario/services/solicitudes-inventario.service.js`, `controllers/solicitudes-inventario.controller.js`, `routes/solicitudes-inventario.routes.js`, `validation/solicitud-inventario.schema.js`
- Create: `src/db/seeders/20261216650000-inventario-solicitudes.mjs`
- Modify: `src/modules/inventario/services/inventario.service.js` (exportar `descontarExistenciaEnTx`)
- Modify: `src/server/server.mjs` (mount `/api/inventario/solicitudes`)
- Modify: `src/modules/catalogs/services/referencias.service.js` (`controla_inventario` en attributes de productosOpciones)
- Test: `src/__tests__/solicitudesInventarioHttp.test.js`

**Interfaces:**
- Consumes: `descontarExistenciaEnTx(tx, {...})` y `sumarExistencia` existentes; `assertEmpresaAsignada/empresaScope`; folio retry patrón `createSolicitud`.
- Produces:
  - `createSolicitudInventario(data, userId)`, `listSolicitudesInventario(query, userId)`, `getSolicitudInventario(id, userId)`, `aprobarSolicitudInventario(id, userId)`, `rechazarSolicitudInventario(id, motivo, userId)`, `despacharSolicitudInventario(id, detalles, userId)`, `recibirSolicitudInventario(id, detalles, userId)`, `cancelarSolicitudInventario(id, motivo, userId)` — firmas y reglas en spec §2.
  - Sedes: `GET /` any(solicitar|gestionar), `GET /:id` any, `POST /` solicitar, acciones `/:id/aprobar|rechazar|despachar|recibir|cancelar` gestionar.
  - Schemas: create (tipo enum, almacenes/centro ids reglas cruzadas en service, detalles[] min 1), rechazar/cancelar ({ motivo } requerido), despachar/recibir ({ detalles: [{ detalle_id, cantidad }] }).

- [ ] **Step 1: Tests RED** (fixtures como inventarioHttp: empresa, 2 almacenes, centro, producto control con existencia vía ajuste positivo o recepción): crear consumo válido; crear traspaso válido; inválidos: consumo sin centro 400, consumo con destino 400, traspaso mismo almacén 400, traspaso con centro 400, producto no-inventariable/inactivo/otra empresa 400, duplicado producto 400; folio correlativo misma empresa; aprobar→despachar total (completada, origen −, movimiento surtido con detalle+centro); despachar parcial una línea (completada_parcial); saldo insuficiente 2ª línea atómico (Focus 1); traspaso despachar → en_transito, recibir parcial → destino suma parcial + completada_parcial (Focus 3); recibir total → completada; transiciones inválidas (despachar pendiente, recibir consumo, doble despacho) 409; rechazar sin motivo 400; cancelar con motivo OK / sin movimientos; cancelar tras despachar 409; permisos: solicitante crea pero aprobar 403, gestionar-only lista; empresa ajena 403. Correr → FAIL.
- [ ] **Step 2: Implementar** service completo spec §2 + rutas/controller/schema/seeder/mount/export helper/opciones atributo; `db:seed` seeder standalone si global falla preexistente.
- [ ] **Step 3: Correr** solicitudesInventarioHttp + inventarioHttp + recepcionesHttp DB → PASS; lint.
- [ ] **Step 4: Commit** — `feat(inventario): solicitudes internas aprobar despachar recibir`.

### Task 3: Vista solicitudes internas + sidebar + SW v46

**Files:**
- Create: `src/views/app/inventario-solicitudes.ejs`, `public/js/inventario-solicitudes.js`
- Modify: `src/server/viewRoutes.js` (`/app/inventario-solicitudes` any solicitar|gestionar → count pin 18→19), `src/views/partials/sidebar.ejs` (entrada + sección suma `inventario:solicitar`), `package.json` globs (+`public/js/inventario-solicitudes.js`), `public/service-worker.js` (v46)
- Test: pins `appViews.test.js`

**Interfaces:**
- Consumes: endpoints T2 + almacenes/centros/productos opciones (productos con `controla_inventario` para deshabilitar).

- [ ] **Step 1: Pins RED** — html `data-view="inventario-solicitudes-view"`, js endpoints `/api/inventario/solicitudes`, `data-despachar`, viewRoute count 19, sidebar href. Correr appViews → FAIL.
- [ ] **Step 2: Implementar** EJS+JS (lista/filtros, crear con toggle tipo y renglones, detalle con botones/dialogs según estado+permiso vía data-can-*).
- [ ] **Step 3: Correr** appViews + node --check + lint → PASS.
- [ ] **Step 4: Commit** — `feat(inventario): vista de solicitudes internas (SW v46)`.

### Task 4: Verificación final + dist + cierre

- [ ] `db:migrate` ×2; lint; suite DB serial `-w 1` verde; sin-env verde.
- [ ] `build:clean`; ledger `.superpowers/sdd/2026-12-16-solicitudes-inventario/progress.md`; checkboxes plan; push.

**Fuera de alcance:** edición tras crear, múltiples despachos por detalle, distribución multi-centro, valuación, presupuesto del consumo, pagos, adjuntos.
