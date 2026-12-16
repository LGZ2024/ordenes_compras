# Cotizaciones flujo completo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cerrar los huecos de unidades (forward + backfill), editar cotizaciones en borrador, formatear moneda real y rediseñar el dialog de alta/edición.

**Architecture:** Cambios aditivos en catálogo de opciones, una migración de backfill idempotente, refactor del formulario JS a `openForm(cot|null)` y reestructura del `<dialog>` EJS con estilos scoped siguiendo el patrón `#solicitud-dialog`.

**Tech Stack:** Express + EJS, Sequelize/MySQL, vanilla JS IIFE, Jest (static source tests + DB-gated suites), oxlint.

**Spec:** `docs/superpowers/specs/2026-12-15-cotizaciones-flujo-completo-design.md`

## Global Constraints

- Repo NO es git: no hay commits; cada tarea cierra con verificación de tests/lint.
- Fechas de migración: `20261215000000-backfill-unidades-cotizaciones.cjs` (después de 20261210*).
- No cambiar contratos existentes; solo agregar `unidad_medida_id` a opciones de productos/servicios.
- Mantener todos los IDs actuales que usa `public/js/cotizaciones.js`.
- Tests DB solo corren con `RUN_DB_TESTS=1` (`$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="..."`).
- Sin scroll horizontal en el dialog; ancho `min(900px, 95vw)`.
- Moneda por `Intl.NumberFormat('es-MX', { style: 'currency', currency })`.

## Review Focus

- Draft cuya solicitud/proveedor ya no aparece en opciones: el select deshabilitado debe mostrar el valor real (fallback desde detalle), no quedar vacío. Test: assert estático de `ensureOption` en `appViews.test.js` (Task 5).
- Concepto manual sin precio de referencia: al elegir producto/servicio debe heredar `unidad_medida_id` del catálogo. Test: assert estático `data-unidad` + `_opciones` (Task 1).
- Cotización USD: importes con código de moneda, no `$` fijo. Test: assert estático `Intl.NumberFormat` + `currency` (Task 3).
- Backfill repetido: segunda corrida no debe cambiar filas. Test DB ejecuta `up()` dos veces (Task 2).
- Dialog en viewport angosto: grid colapsa a 1 columna y el cuerpo solo scrollea vertical. Test: asserts de `overflow-x: hidden` y `@media` (Task 4).

---

### Task 1: Unidad forward (catálogo + autofill)

**Files:**
- Modify: `src/modules/catalogs/services/referencias.service.js:14,25`
- Modify: `public/js/cotizaciones.js:75-87` (`fillRefOptions`), `:140` (listener ref)
- Test: `src/__tests__/appViews.test.js` (bloque cotizaciones), `src/__tests__/catalogsHttp.test.js`

**Interfaces:**
- Produces: cada opción de `/api/productos/opciones` y `/api/servicios/opciones` incluye `unidad_medida_id`; `select._opciones` en el DOM; `<option data-unidad="<id|null>">`.

- [ ] **Step 1: Escribir asserts fallidos**

En `appViews.test.js` bloque cotizaciones agregar:

```js
expect(js).toContain('data-unidad=')
expect(js).toContain('select._opciones')
```

En `catalogsHttp.test.js` (suite opciones) agregar tras obtener productos:

```js
const prodOps = await (await fetch(`${base}/api/productos/opciones`, { headers: cotS })).json()
expect(prodOps.data[0]).toHaveProperty('unidad_medida_id')
```

- [ ] **Step 2: Correr y ver fallar**

Run: `npm test -- --testPathPattern="appViews"` → FAIL por `data-unidad=`.
Run: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="catalogsHttp"` → FAIL por propiedad faltante.

- [ ] **Step 3: Implementar**

`referencias.service.js`: agregar `unidad_medida_id` a `attributes` en ambos listados.

`fillRefOptions`:

```js
select._opciones = opciones.data
select.innerHTML =
  '<option value="">Seleccionar...</option>' +
  opciones.data
    .map((item) => {
      const code = item.sku || item.codigo || ''
      return `<option value="${item.id}" data-unidad="${item.unidad_medida_id ?? ''}">${escapeHtml(code ? `${code} — ${item.nombre}` : item.nombre)}</option>`
    })
    .join('')
```

Listener del ref (donde ya existe `div.querySelector('[data-con-ref]').addEventListener('change', ...)`):

```js
div.querySelector('[data-con-ref]').addEventListener('change', (event) => {
  const opt = event.target.selectedOptions[0]
  if (opt) filaConcepto.dataset.unidadId = opt.dataset.unidad || filaConcepto.dataset.unidadId || ''
  renderPriceSuggestion(div)
})
```

- [ ] **Step 4: Verificar**

Run: `node --check public/js/cotizaciones.js; npm run lint`
Run: `npm test -- --testPathPattern="appViews"` → PASS
Run: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="catalogsHttp"` → PASS

---

### Task 2: Migración backfill de unidades

**Files:**
- Create: `src/db/migrations/20261215000000-backfill-unidades-cotizaciones.cjs`
- Test: `src/__tests__/backfillUnidades.test.js`

**Interfaces:**
- Produces: `module.exports = { up(queryInterface), down() }`; rellena `conceptos_cotizacion.unidad_medida_id` y luego `conceptos_orden_compra.unidad_medida_id`.

- [ ] **Step 1: Escribir test DB fallido**

Nuevo `backfillUnidades.test.js` (patrón de `cotizacionesMigrations.test.js`):

```js
import { createRequire } from 'node:module'
import sequelize from '../db/db.js'
const require = createRequire(import.meta.url)
const migration = require('../db/migrations/20261215000000-backfill-unidades-cotizaciones.cjs')

describeDb('backfill unidades', () => {
  it('rellena conceptos de cotización citados y es idempotente', async () => {
    // INSERT raw: empresa, centro, usuario/rol, proveedor, solicitud,
    // concepto_solicitud (unidad X), cotizacion, conceptos_cotizacion (unidad NULL,
    // concepto_solicitud_id citado; y otro con producto_id y unidad NULL)
    // ... fixtures con prefijo único ...
    const qi = sequelize.getQueryInterface()
    await migration.up(qi)
    const [rows] = await sequelize.query(
      `SELECT unidad_medida_id FROM conceptos_cotizacion WHERE id = ${conceptoId}`
    )
    expect(Number(rows[0].unidad_medida_id)).toBe(unidadId)
    await migration.up(qi) // idempotente
    const [again] = await sequelize.query(
      `SELECT unidad_medida_id FROM conceptos_cotizacion WHERE id = ${conceptoId}`
    )
    expect(Number(again[0].unidad_medida_id)).toBe(unidadId)
  })
})
```

- [ ] **Step 2: Correr y ver fallar**

Run: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="backfillUnidades"` → FAIL (módulo no existe).

- [ ] **Step 3: Crear migración**

`up` con guards `tableExists` y las dos sentencias del spec (COALESCE citado→producto→servicio; órdenes desde cotización). `down` no-op. Loguear solo conteo con `console.log` si aplica (patrón migraciones existentes).

- [ ] **Step 4: Aplicar y verificar idempotencia real**

Run: `npm run db:migrate` dos veces → segunda sin cambios.
Run: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="backfillUnidades"` → PASS.

---

### Task 3: Moneda en importes

**Files:**
- Modify: `public/js/cotizaciones.js:42-43` (`money`), usos en lista/detalle
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**
- Produces: `money(value, moneda = 'MXN')` con `Intl.NumberFormat`; usos: `money(row.total, row.moneda)`, `money(cot.x, cot.moneda)`, `money(c.total, cot.moneda)`, `money(i.importe, cot.moneda)`.

- [ ] **Step 1: Assert fallido**

```js
expect(js).toContain("Intl.NumberFormat('es-MX'")
expect(js).toContain('currency')
expect(js).toContain('money(row.total, row.moneda)')
```

- [ ] **Step 2: Verificar fallo** — `npm test -- --testPathPattern="appViews"` FAIL.

- [ ] **Step 3: Implementar**

```js
const money = (value, moneda = 'MXN') =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: moneda }).format(
    Number(value ?? 0)
  )
```

Actualizar todos los usos de lista y detalle para pasar la moneda. No tocar sugerencias de precio (ya muestran código).

- [ ] **Step 4: Verificar** — `node --check`, `npm run lint`, appViews PASS.

---

### Task 4: Rediseño del dialog

**Files:**
- Modify: `src/views/app/cotizaciones.ejs:50-98`
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**
- Produces: `#cotizacion-dialog-title`, `.dlg-header`, `.dlg-close#cotizacion-cerrar-x`, `.dlg-body`, `.form-grid`, `.concepto-card`, `.dlg-footer`; conserva IDs existentes (`cotizacion-solicitud|proveedor|numero|fecha|vigencia|dias|condicion|moneda|tc|renglones|conceptos|add-concepto|cancelar`, `live-*`).

- [ ] **Step 1: Asserts fallidos**

```js
expect(html).toContain('id="cotizacion-dialog-title"')
expect(html).toContain('class="dlg-header"')
expect(html).toContain('class="concepto-card"')
expect(html).toContain('overflow-x: hidden')
expect(html).toContain('@media (max-width: 640px)')
```

- [ ] **Step 2: Verificar fallo** — appViews FAIL.

- [ ] **Step 3: Reestructurar EJS**

Seguir el esqueleto del spec: header oscuro + cuerpo `.dlg-body > .form-grid` + fieldset de conceptos con `.concepto-card` + barra de totales + `.dlg-footer`. Estilos scoped bajo `#cotizacion-dialog` (copiar lenguaje de `#solicitud-dialog`: header `#1a2744`, inputs full-width, focus `#4a90d9`, footer `#f8f9fa`). Reglas clave: `width: min(900px, 95vw)`, `overflow: hidden`, `.dlg-body { max-height: 70vh; overflow-y: auto; overflow-x: hidden; }`, grid 2 cols con `.full`, `@media (max-width: 640px) { .form-grid { grid-template-columns: 1fr; } }`. El botón ✕ lleva id `cotizacion-cerrar-x`.

- [ ] **Step 4: Verificar** — appViews PASS, `npm run lint`.

---

### Task 5: Editar borrador

**Files:**
- Modify: `public/js/cotizaciones.js` (estado, fila, refactor `openCreate`→`openForm`, `openEdit`, submit, listeners)
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**
- Consumes: Task 1 (`data-unidad`, `_opciones`), Task 4 (ids del dialog), API `GET/PATCH /api/cotizaciones/:id`.
- Produces: `state.editingId`, `openForm(cot|null)`, `openEdit(id)`, `ensureOption(select, id, label)`, botón `[data-editar]` gated `canManage && row.estado === 'borrador'`.

- [ ] **Step 1: Asserts fallidos**

```js
expect(js).toContain('data-editar')
expect(js).toContain('openEdit')
expect(js).toContain('Editar cotización')
expect(js).toContain('ensureOption')
expect(js).toContain('state.editingId')
```

- [ ] **Step 2: Verificar fallo** — appViews FAIL.

- [ ] **Step 3: Implementar**

- Fila: `<button type="button" data-editar="${row.id}">Editar</button>` antes de Eliminar, misma condición.
- `openCreate` queda como `openForm(null)`.
- `openForm(cot)`: `form.reset()`, `state.editingId = cot?.id ?? null`, título según modo, carga de opciones igual que hoy; en edición `ensureOption(solSelect, cot.solicitud.id, cot.solicitud.folio)` + `ensureOption(provSelect, cot.proveedor.id, cot.proveedor.razon_social)`, selects `disabled = true`, renglones preview `display:none`; prefill cabecera, `addConceptoRow` por concepto (incluye `unidad_medida_id`, `concepto_solicitud_id`, `impuestos` mapeados desde `impuestosDetalle`), `syncTipoCambio()`, `recalcTotales()`, `loadPriceReferences()`.
- Submit: construye payload como hoy; si `state.editingId` → `delete payload.solicitud_id; delete payload.proveedor_id` y `PATCH /api/cotizaciones/:id`, toast "Cotización actualizada"; si no → `POST`, toast actual.
- tbody: manejar `[data-editar]` → `openEdit(Number(...))`.
- ✕: listener `cotizacion-cerrar-x` → `dialog.close()`.

- [ ] **Step 4: Verificar** — appViews PASS; `node --check`; `npm run lint`; DB: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="cotizacionesHttp"` PASS (PATCH ya cubierto).

---

### Task 6: Verificación final

- [ ] `node --check public/js/cotizaciones.js`
- [ ] `npm run lint` → 0 errores
- [ ] `npm run db:migrate` dos veces → segunda "sin pendientes"/0 cambios
- [ ] `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="cotizacionesHttp|backfillUnidades|catalogsHttp"` → PASS
- [ ] `npm test` → suite completa, 0 fallos
- [ ] SQL manual: `SELECT COUNT(*) FROM conceptos_cotizacion WHERE unidad_medida_id IS NULL AND (concepto_solicitud_id IS NOT NULL OR producto_id IS NOT NULL OR servicio_id IS NOT NULL)` → 0 (o solo huérfanos sin fuente)
- [ ] Recordatorio: recarga dura en navegador (service worker cachea `/js/cotizaciones.js`).
