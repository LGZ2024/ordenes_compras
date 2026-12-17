# Salidas de inventario manuales Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Registrar salidas de consumo desde almacén con centro de costo imputado, reutilizando el mismo helper que el futuro flujo de solicitudes internas (B).

**Architecture:** Migración guarded agrega `centro_costo_id` al movimiento. Helper `descontarExistenciaEnTx` en inventario.service concentra lock+validación+decremento (ajuste negativo y salida lo comparten; B agregará detalleId/etapa). Entradas de recepción y ajustes graban centro cuando aplica.

**Tech Stack:** Node ESM, Express 5, Sequelize/MySQL, Jest ESM, EJS + JS vanilla.

**Spec:** `docs/superpowers/specs/2026-12-16-salidas-inventario-design.md`

## Global Constraints

- Permiso único `inventario:gestionar` (sin permiso nuevo). Salida manual requiere `centro_costo_id`; ajuste lo acepta opcional; entrada lo toma de la orden.
- Costo de salida = `null` (sin valuación promedio todavía). Históricos con centro NULL no se reescriben.
- Migraciones idempotentes con guards `information_schema`; `npm run db:migrate` ×2. Suite DB siempre serial `-w 1`. Commits por tarea, push final. Nunca stagear `.env`.
- Service worker v42→v43 en T3.

## Review Focus

1. **Salida sin centro o con centro de otra empresa/inactivo**: debe dar 400, nunca postear imputación inválida. PIN: tests T2.
2. **Concurrencia salida vs ajuste negativo sobre misma existencia**: lock `FOR UPDATE` serializa; saldo nunca negativo ni doble descuento. PIN: test T2 secuencial (descuenta saldo exacto tras ajuste) + CHECK DB como red.
3. **Refactor ajuste negativo al helper rompe comportamiento previo**: PIN: tests existentes de ajustes en inventarioHttp deben pasar sin cambios de expectativas.
4. **Entrada de recepción sin centro en solicitud** (órdenes viejas): movimiento con NULL, no crash. PIN: la entrada histórica no se recrea; el hook usa `?? null` — cubierto por no-assert en suites previas + assert positivo nuevo.
5. **Usuario solo `inventario:gestionar` abre dialog salida**: centros opciones debe responderle (consumidor agregado). PIN: test HTTP T2 GET centros opciones con headers inventario-only → 200.

---

### Task 1: Columna centro_costo en movimientos + modelo/asociación

**Files:**
- Create: `src/db/migrations/20261216600000-add-centro-costo-movimientos.cjs`
- Modify: `src/models/movimientos_inventario.js` (campo `centro_costo_id` nullable tras `etapa_solicitud`)
- Modify: `src/config/modelAssociations.js` (import ya existe CentroCosto; `MovimientoInventario.belongsTo(CentroCosto, { foreignKey: 'centro_costo_id', as: 'centroCosto' })`)
- Test: extender `src/__tests__/inventarioMigrations.test.js`

**Interfaces:**
- Consumes: tabla `movimientos_inventario` de tarea 1 del plan MVP (ya migrada).
- Produces: columna + FK `fk_movinv_centro_costo` → `centros_costos.id` + índice `idx_movimientos_centro`; alias asociación `centroCosto`.

- [ ] **Step 1: Test RED** — extender inventarioMigrations: `SHOW COLUMNS` contiene `centro_costo_id`; FK en `information_schema.KEY_COLUMN_USAGE` con `CONSTRAINT_NAME='fk_movinv_centro_costo'`; índice `idx_movimientos_centro` existe. Correr DB → FAIL.
- [ ] **Step 2: Migración guarded** — `information_schema.COLUMNS` count para saltar `ADD COLUMN centro_costo_id INT NULL`; FK e índice con guards patrón repo; `down` fail-closed.
- [ ] **Step 3: Modelo + asociación** según Interfaces; `node --check` ambos.
- [ ] **Step 4: Migrar ×2 + test PASS.**
- [ ] **Step 5: Commit** — `feat(db): centro_costo_id en movimientos de inventario`.

### Task 2: Backend salidas + centro en entrada/ajuste/listado

**Files:**
- Modify: `src/modules/inventario/services/inventario.service.js` (helper + `registrarSalida` + refactor ajuste + includes/filtro)
- Modify: `src/modules/inventario/validation/inventario.schema.js` (`salidaSchema`; `ajusteSchema` + `centro_costo_id` opcional)
- Modify: `src/modules/inventario/controllers/inventario.controller.js` (`salida`)
- Modify: `src/modules/inventario/routes/inventario.routes.js` (`POST /salidas`)
- Modify: `src/modules/catalogs/routes/centros.routes.js` (agregar `'inventario:gestionar'` a any-permission de `/opciones`)
- Modify: `src/modules/compras/services/recepciones.service.js` (`cargarOrdenEnviada` incluye `centro_costo_id` de solicitud; hook graba `centro_costo_id: orden.solicitud?.centro_costo_id ?? null`)
- Test: extender `src/__tests__/inventarioHttp.test.js`

**Interfaces:**
- Consumes: T1 columna/asociación; `sumarExistencia` existente.
- Produces:
  - `descontarExistenciaEnTx(transaction, { almacen, producto, cantidad, tipo, usuarioId, comentario, centroCostoId = null, detalleId = null, etapa = null })` → crea movimiento (costo null) y decrementa con lock; `ConflictError('Existencia insuficiente')` si sin fila o saldo < cantidad.
  - `validarCentroCosto(centroCostoId, empresaId, transaction)` → `CentroCosto.findOne({ where: { id, empresa_id, activo: true } })`, si no → `ValidationError` 400.
  - `registrarSalida(data, userId)` (tx): almacén existe+activo, empresa asignada, producto misma empresa, centro requerido válido → helper tipo `'salida'`. Retorna movimiento con includes.
  - `registrarAjuste` negativo usa helper (mismo mensaje 409); positivo igual que hoy + centro opcional validado si viene.
  - `listMovimientos`: filtro `centro_costo_id` en allowedFilters; include `centroCosto` (id/clave/nombre) en listados y en respuesta de ajuste/salida.
  - Ruta `POST /salidas` → `requirePermission('inventario:gestionar')` + `validateSchema(salidaSchema)`; controller `salida` → `created(... 'Salida registrada exitosamente')`.

- [ ] **Step 1: Tests RED** en inventarioHttp: (a) entrada recepción existente ahora aserta `mov1.centro_costo_id === centro.id`; (b) salida válida (centro de la empresa) descuenta existencia y movimiento tipo salida con centro; (c) salida sin `centro_costo_id` → 400; (d) salida con centro de empresaB → 400; (e) salida cantidad > saldo → 409; (f) ajuste con centro válido persiste centro; (g) `GET /api/centros-costos/opciones?empresa_id=` con usuario solo-inventario... (reusar `limited` NO tiene inventario; crear usuario `inv-only` con solo `inventario:gestionar` + empresa asignada) → 200. Correr → FAIL.
- [ ] **Step 2: Implementar** según Interfaces (helper + refactor + endpoints + hook centro + include/filtro + any-permission centros).
- [ ] **Step 3: Correr** inventarioHttp + recepcionesHttp DB → PASS (regresión ajustes/entradas); lint.
- [ ] **Step 4: Commit** — `feat(inventario): salidas manuales con centro de costo`.

### Task 3: Vista — botón/dialog salida + columna centro + SW v43

**Files:**
- Modify: `src/views/app/inventario.ejs` (botón es por-fila en JS; dialog `#salida-dialog` con hidden almacen/producto, select `#salida-centro` required, cantidad, comentario; columna "Centro costo" en tabla movimientos)
- Modify: `public/js/inventario.js` (`data-salida`, `openSalida` carga centros opciones, submit POST salidas, render centro en movimientos)
- Modify: `public/service-worker.js` (v42→v43)
- Test: pins en `src/__tests__/appViews.test.js` (extender bloque inventario)

**Interfaces:**
- Consumes: `POST /api/inventario/salidas` (T2), `GET /api/centros-costos/opciones?empresa_id=` (consumidor agregado T2).

- [ ] **Step 1: Pins RED** — js contiene `/api/inventario/salidas` y `data-salida`; html contiene `id="salida-dialog"` y `Centro costo`. Correr appViews → FAIL.
- [ ] **Step 2: Implementar** EJS+JS+SW según Interfaces (patrón dialog ajuste existente; centros se cargan al abrir con empresa actual `state.empresaId`).
- [ ] **Step 3: Correr** appViews + `node --check public/js/inventario.js` + lint → PASS.
- [ ] **Step 4: Commit** — `feat(inventario): dialog de salida con centro de costo (SW v43)`.

### Task 4: Verificación final + dist + cierre

**Files:**
- Modify: `dist/bundle.mjs`, plan (checkboxes), ledger `.superpowers/sdd/2026-12-16-salidas-inventario/progress.md` (crear)

- [ ] `db:migrate` ×2 sin pendientes; lint limpio.
- [ ] Suite DB serial `-w 1` todo verde; suite sin env verde.
- [ ] `build:clean` bundle commiteado; ledger + checkboxes; push.

**Fuera de alcance:** flujo solicitud interna (B), traspasos, valuación promedio, devoluciones, pagos/CxP, adjuntos.
