# Cierre del módulo de compras Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corregir los defectos puntuales y el código muerto hallados en la auditoría integral (facturas, recepciones, catálogos) para que la cadena de compras quede al 100%.

**Architecture:** Fixes acotados en servicios existentes (facturas.service.js, recepciones.service.js), migraciones guarded para 3 limpiezas de schema (cantidad_rechazada, precio_referencia, FKs de moneda), borrado de archivos muertos verificados sin referencias. Cada tarea cierra con su test RED→GREEN y commit.

**Tech Stack:** Node ESM, Express 5, Sequelize/MySQL, Jest ESM.

**Spec:** `docs/superpowers/specs/2026-12-16-cierre-modulo-compras-design.md`

## Global Constraints

- Repo con git en `main`; commits convencionales por tarea, push final a `origin`.
- NUNCA stagear `.env` (ya ignorado). Verificar `git diff --cached --stat` sin secretos antes de cada commit.
- Migraciones idempotentes con guards `tableExists`/conteo en `information_schema` (patrón del proyecto); correr `npm run db:migrate` dos veces (2ª sin cambios).
- Verificación full con BD = **serial**: `$env:RUN_DB_TESTS='1'; npm test -- -w 1` (el paralelo tiene interferencia cross-suite preexistente).
- `npm run lint` limpio + `node --check` en cada JS modificado.
- NO tocar: columnas `created_by/updated_by/deleted_by` (las escriben los `auditHooks` globales — vivas), enum `reserva_a_compromiso` (soportado por el motor), módulo `pagos` (solo FK de moneda en T6 si aplica).

## Review Focus

1. **Migración FK de moneda revienta con valores huérfanos** en alguna tabla (codes fuera de catálogo) → pre-flight `SELECT DISTINCT moneda` por tabla en T6 antes de `ALTER`; si hay huérfanos, abortar migración con error claro y limpiar datos primero.
2. **T2 rompe edición legítima** de factura borrador cuya orden cambió de estado → test debe cubrir el caso feliz (editar borrador con orden enviada sigue funcionando).
3. **T3 cap acumulativo en enviar rompe fixtures** con 2 facturas borrador válidas → el segundo envío a `pendiente_revision` debe dar 409 (ese es el comportamiento buscado; ajustar solo expectativas viejas si alguna asumía lo contrario).
4. **T4 drop de `cantidad_rechazada` rompe inserts crudos de tests** (`bulkCreate` con el campo) → grep previo en tests/helpers y limpiar antes de migrar.
5. **T5 drop de `precio_referencia` rompe asserts de shape** en catalogsHttp/preciosHttp → actualizar expectativas exactas de keys en el mismo commit.

---

### Task 1: Bug historial al cancelar factura

**Files:**
- Modify: `src/modules/compras/services/facturas.service.js:691-706`
- Test: `src/__tests__/facturasHttp.test.js`

**Interfaces:**
- Consumes: nada nuevo. `escribirHistorialFactura(facturaId, anterior, nuevo, userId, comentario, transaction)`.
- Produces: historial correcto `previo→cancelada`.

- [ ] **Step 1: Test RED** — en el bloque de cancelar existente, tras cancelar, leer historial y exigir `estado_anterior` == estado previo real (p. ej. `'borrador'`), no `'cancelada'`:

```js
const hist = (await (await fetch(`${base}/api/facturas/${id}`, { headers: S })).json()).data.historial
expect(hist[0].estado_anterior).toBe('borrador')
expect(hist[0].estado_nuevo).toBe('cancelada')
```

- [ ] **Step 2: Correr y ver fallar** — `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="facturasHttp"` → FAIL (`cancelada` en anterior, bug actual).
- [ ] **Step 3: Fix** — en `cancelarFactura`, capturar `const anterior = factura.estado` **antes** de `factura.update(...)` y pasarlo a `escribirHistorialFactura`.
- [ ] **Step 4: Correr y ver pasar** → PASS.
- [ ] **Step 5: Commit** — `fix(facturas): historial correcto al cancelar`.

---

### Task 2: `updateFactura` revalida contra la orden

**Files:**
- Modify: `src/modules/compras/services/facturas.service.js` (`updateFactura`, ~:367-431)
- Test: `src/__tests__/facturasHttp.test.js`

**Interfaces:**
- Consumes: `validarFacturaContraOrden` existente (create :73-86) — reutilizar tal cual.
- Produces: PATCH con empresa/proveedor que no coinciden con la orden, o con la orden en estado inválida/cerrada → error (mismo tipo que en create).

- [ ] **Step 1: Test RED** — crear factura feliz; PATCH con `proveedor_id` de otro proveedor (o `empresa_id` ajena) → esperar 409/400 con mensaje de la validación. Hoy pasa (200).
- [ ] **Step 2: Correr y ver fallar** → FAIL (200).
- [ ] **Step 3: Implementar** — en `updateFactura`, cargar la orden (incl. solicitud/empresa) y llamar `validarFacturaContraOrden({empresa_id: data.empresa_id ?? factura.empresa_id, proveedor_id: data.proveedor_id ?? factura.proveedor_id, orden})` dentro de la tx, antes de aplicar cambios. No romper el happy path: editar borrador con mismos empresa/proveedor sigue 200.
- [ ] **Step 4: Correr y ver pasar** (incl. happy path existente) → PASS.
- [ ] **Step 5: Commit** — `fix(facturas): update revalida empresa/proveedor contra la orden`.

---

### Task 3: Cap acumulativo también en `enviar` de factura

**Files:**
- Modify: `src/modules/compras/services/facturas.service.js` (`enviar`, ~:817-848)
- Test: `src/__tests__/facturasHttp.test.js`

**Interfaces:**
- Consumes: lógica de `validarCantidadesAprobacion` (:526-588) — Σaprobada + líneas ≤ Σrecibido.
- Produces: `enviar` rechaza (409) cuando `Σaprobada + ΣlíneasDeEstaFactura > Σrecibido` por concepto.

- [ ] **Step 1: Test RED** — datos: orden enviada con recibido ≥ cantidad; **dos facturas borrador** cuyas cantidades suman > recibido pero cada una ≤ recibido. Enviar la 1ª → 200 `pendiente_revision`. Enviar la 2ª → esperar **409** (hoy 200 porque el cap de enviar ignora la 1ª pendiente: hay que contarla como comprometida si está `pendiente_revision`, no solo `aprobada`).
  - Nota de diseño: Σ comprometida = `aprobada + pendiente_revision` (excl. la propia si ya está enviada — el guard de estado ya bloquea re-envío).
- [ ] **Step 2: Correr y ver fallar** → FAIL (2ª envía 200).
- [ ] **Step 3: Implementar** — en `enviar`, además del cap por línea vs recibido/ordenado, sumar por concepto: `Σ(estado IN ('aprobada','pendiente_revision') ∧ id ≠ esta) + cantidadLínea > Σrecibido` → `ConflictError('La cantidad facturada excede la cantidad recibida')`.
- [ ] **Step 4: Correr y ver pasar** (happy path + aprobar siguen verdes) → PASS.
- [ ] **Step 5: Commit** — `fix(facturas): cap acumulativo tambien en enviar`.

---

### Task 4: Recepciones — cablear `almacen_id`, eliminar `cantidad_rechazada`

**Files:**
- Create: `src/db/migrations/20261216100000-recepciones-drop-cantidad-rechazada.cjs`
- Modify: `src/models/conceptos_recepcion.js` (quitar `cantidad_rechazada`)
- Modify: `src/modules/compras/validation/recepcion.schema.js` (quitar `cantidad_rechazada`; agregar `almacen_id` opcional)
- Modify: `src/modules/compras/services/recepciones.service.js` (validar almacén de la empresa de la orden al crear/actualizar; store)
- Test: `src/__tests__/recepcionesHttp.test.js`

**Interfaces:**
- Consumes: `assertEmpresaAsignada` / patrón de validación de centros existentes en el mismo servicio.
- Produces: `POST/PATCH /api/recepciones` acepta `almacen_id?: number|null`; si viene, debe ser `activo=true AND empresa_id = orden.solicitud.empresa_id` → si no, 400. Respuesta incluye `almacen_id`, **no** incluye `cantidad_rechazada` en líneas.

- [ ] **Step 1: Tests RED** — (a) create con `almacen_id` válido de la empresa → 201 y persiste; (b) create con `almacen_id` de otra empresa → 400; (c) respuesta de GET detalle: líneas **sin** propiedad `cantidad_rechazada`.
- [ ] **Step 2: Correr y ver fallar** → FAIL en (a) almacén ignorado/no persistido y (c) propiedad presente.
- [ ] **Step 3: Implementar**
  a. Migración guarded: `ALTER TABLE conceptos_recepcion DROP COLUMN cantidad_rechazada` si existe (conteo en `information_schema.COLUMNS`); `down` re-agrega `DECIMAL(12,2) NOT NULL DEFAULT 0`.
  b. Modelo: quitar campo. Schema Zod: quitar `cantidad_rechazada`, agregar `almacen_id: z.number().int().positive().nullable().optional()`.
  c. Service: al crear/actualizar, si `almacen_id` viene ≠ null → cargar `Almacen` y exigir `activo && empresa_id === orden.solicitud.empresa_id` (400 si no); persistir en el create.
  d. Grep previo en `src/__tests__` + helpers: quitar `cantidad_rechazada` de fixtures/inserts crudos.
- [ ] **Step 4: Aplicar migración dos veces** (`npm run db:migrate`) → 2ª sin cambios.
- [ ] **Step 5: Correr y ver pasar** → PASS.
- [ ] **Step 6: Commit** — `feat(recepciones): almacen destino + elimina cantidad_rechazada muerta`.

---

### Task 5: Eliminar `precio_referencia` de productos/servicios

**Files:**
- Create: `src/db/migrations/20261216200000-drop-precio-referencia.cjs`
- Modify: `src/models/productos.js`, `src/models/servicios.js`, `src/modules/catalogs/validation/catalog.schema.js`, `src/views/app/productos.ejs`, `src/views/app/servicios.ejs`, `public/js/productos.js`, `public/js/servicios.js`
- Test: `src/__tests__/catalogsHttp.test.js` (ajustar asserts de shape)

**Interfaces:**
- Produces: catálogo sin campo precio de referencia en API/UI; el precio vivo sigue siendo `proveedor_productos.precio_unitario`.

- [ ] **Step 1: Inventario** — `findstr /s precio_referencia src` → lista cerrada de archivos a tocar (modelos, schema :50/:71, EJS forms/tablas, JS forms/listas, tests).
- [ ] **Step 2: Test RED** — en catalogsHttp: crear producto → respuesta **sin** propiedad `precio_referencia` (hoy existe). Igual servicio.
- [ ] **Step 3: Correr y ver fallar** → FAIL (propiedad presente).
- [ ] **Step 4: Implementar** — quitar campo de modelos/schemas/EJS/JS; migración guarded `DROP COLUMN precio_referencia` en `productos` y `servicios`; `down` re-agrega `DECIMAL(14,4) NULL`. Actualizar asserts de shape que lo incluyan.
- [ ] **Step 5: Migrar ×2 + correr y ver pasar** → PASS.
- [ ] **Step 6: Commit** — `chore(catalogos): elimina precio_referencia duplicado`.

---

### Task 6: FKs de `moneda` a `monedas.codigo`

**Files:**
- Create: `src/db/migrations/20261216300000-moneda-fks.cjs`
- Test: `src/__tests__/catalogsMigrations.test.js`

**Interfaces:**
- Tablas objetivo: `productos.moneda`, `servicios.moneda`, `proveedor_productos.moneda`, `proveedor_servicios.moneda`, `cotizaciones.moneda`, `ordenes_compra.moneda`, `facturas_proveedor.moneda`, `pagos.moneda` (solo las que existan y sin FK previa — verificar con `information_schema` en `up` y vía query de pre-flight).
- `conceptos_solicitud.moneda_estimacion` YA tiene FK — no tocar.

- [ ] **Step 1: Pre-flight (solo lectura)** — query `SELECT DISTINCT moneda FROM <tabla>` por cada tabla objetivo; confirmar que todo valor ∈ `monedas.codigo`. Si hay huérfanos: corregirlos con UPDATE puntual ANTES de migrar (registrar en ledger qué se corrigió).
- [ ] **Step 2: Test RED** — filas en `information_schema.KEY_COLUMN_USAGE` con `CONSTRAINT_NAME` de FKs de moneda esperadas por tabla (hoy faltan en la mayoría) → FAIL.
- [ ] **Step 3: Correr y ver fallar**.
- [ ] **Step 4: Implementar migración** — por tabla: si no existe FK sobre `moneda`, `ADD CONSTRAINT fk_<tabla>_moneda FOREIGN KEY (moneda) REFERENCES monedas(codigo)`. `down`: drop de esas FKs.
- [ ] **Step 5: Migrar ×2 + correr y ver pasar** → PASS. Extra: insert crudo con moneda inexistente debe fallar (assert opcional en el mismo test vía `Producto.create` con `moneda: 'ZZZ'` → rechaza).
- [ ] **Step 6: Commit** — `feat(db): FKs de moneda a catalogo de monedas`.

---

### Task 7: Borrar código muerto verificado

**Files:** Delete:
- `src/modules/compras/routes/movimientos.routes.js` (huérfano, sin auth — verificar que NO esté montado: grep en `server.mjs`)
- `src/models/cotizacion_documentos.js` (+ quitar import/asociación si existe en `modelAssociations.js`)
- `src/models/factura_documentos.js` (idem)

- [ ] **Step 1: Verificar cero referencias** — grep por nombre de archivo/símbolo en `src/` (fuera de los propios archivos). Si aparece alguna referencia viva: **detener y reportar en ledger**, no borrar.
- [ ] **Step 2: Borrar** archivos + limpiar imports/asociaciones muertas que queden.
- [ ] **Step 3: Verificar** — `node --check` en `modelAssociations.js` (si se tocó), `npm test` completa → PASS.
- [ ] **Step 4: Commit** — `chore: elimina codigo muerto (movimientos route, documentos sin uso)`.

---

### Task 8: Verificación final + push

- [ ] `npm run lint` limpio; `node --check` en archivos tocados.
- [ ] `$env:RUN_DB_TESTS='1'; npm test -- -w 1` → todo verde (serial = modo determinista).
- [ ] `npm test` (sin env) → verde.
- [ ] `git status` limpio; `git push origin main`.
- [ ] Ledger del plan actualizado (`.superpowers/sdd/2026-12-16-cierre-modulo-compras/progress.md`) con rulings y resultado.

**Fuera de alcance (explícito):** versionado completo de cotizaciones (la integridad mínima ya entró en la tanda anterior), whitelist ISO de moneda, módulo `pagos` (solo recibe su FK en T6 si la columna existe), enganche de `almacen_id` a movimientos de inventario (no existe kardex).
