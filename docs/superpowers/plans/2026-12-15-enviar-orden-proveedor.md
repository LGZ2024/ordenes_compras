# Enviar Orden de Compra al proveedor (correo + PDF) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Botón en el detalle de la orden que envía la OC por correo al proveedor con PDF adjunto, sin tocar el flujo de estados.

**Architecture:** `pdfkit` genera el PDF en memoria; una plantilla nueva en `src/emails/` arma el HTML; un endpoint `POST /api/ordenes/:id/enviar-proveedor` orquesta (guards → PDF → `enviarCorreo` → historial). El envío queda separado de "Marcar enviada".

**Tech Stack:** Node ESM, nodemailer (ya configurado), pdfkit (nuevo), Express 5, Jest (ESM experimental).

**Spec:** `docs/superpowers/specs/2026-12-15-enviar-orden-proveedor-design.md`

## Global Constraints

- Repo **sin git** → no hay pasos de commit; verificación = tests + lint + `node --check`.
- Comandos en **PowerShell** (Windows): `npm test -- --testPathPattern="X"`, `$env:RUN_DB_TESTS='1'; npm test -- ...`.
- `npm run lint` debe quedar sin errores; `node --check <archivo>` en cada JS tocado.
- **Nunca enviar SMTP en tests**: los guards deben ejecutarse ANTES de `sendMail`; el happy path solo se prueba manual en dev.
- `enviarCorreo` (src/emails/index.js) en no-producción redirige a `DEV_EMAIL` — se conserva.
- Si se modifica `public/js/*.js` → bump `CACHE_NAME` en `public/service-worker.js` (patrón del proyecto).
- Estilo de correo consistente con plantillas existentes (header "Grupo LG", mismo `from`).

## Review Focus

1. **Test que intenta enviar correo real** → los guards de Task 3 se insertan en anchors ANTES de cualquier envío happy path; las unit tests solo llaman plantilla/validación (nunca `sendMail`). Pinned by: ordenesHttp anchors 409/403 (borrador) y 400 (generada sin correo) — todos fallan antes de SMTP.
2. **Proveedor sin correo (null)** → debe ser 400 con mensaje claro, no crash ni envío a `undefined`. Pinned by: test 400 en it2 (fixtures `Proveedor.create` sin correo → null).
3. **Estado equivocado** (borrador/enviada/rechazada) → 409 antes de cualquier trabajo. Pinned by: test 409 en it1.
4. **Permisos** → sin `ordenes:gestionar` → 403 (middleware antes del servicio). Pinned by: test con `limS` (permisos vacíos) en it1.
5. **`folio`/`attachments` no atraviesan `enviarCorreo`** (index.js destructura fijo) → si no se agregan, el PDF nunca viaja. Pinned by: Task 2 agrega `folio`/`attachments` al destructure + test de plantilla con folio; Task 3 pasa `attachments` en el payload.

---

### Task 1: Generador de PDF

**Files:**
- Create: `src/emails/ordenCompraPdf.js`
- Test: `src/__tests__/ordenCompraPdf.test.js`

**Interfaces:**
- Consumes: `pdfkit` (npm).
- Produces: `generarOrdenPdf(orden) => Promise<Buffer>` — input:
  ```js
  {
    folio: 'OC-2026-0002',
    fechaOrden: '2026-12-16',
    fechaEntrega: '2026-12-20' | null,
    proveedor: 'Esteren',
    moneda: 'MXN',
    conceptos: [{ descripcion, cantidad, precioUnitario, total }], // ≥1
    subtotal, impuestos, retenciones, total
  }
  ```

- [ ] **Step 1: Escribir el test fallido**

`src/__tests__/ordenCompraPdf.test.js`:

```js
import { describe, expect, it } from '@jest/globals'
import { generarOrdenPdf } from '../emails/ordenCompraPdf.js'

const orden = {
  folio: 'OC-TEST-001',
  fechaOrden: '2026-12-16',
  fechaEntrega: '2026-12-20',
  proveedor: 'Esteren',
  moneda: 'MXN',
  conceptos: [{ descripcion: 'Ratón', cantidad: 10, precioUnitario: 48, total: 480 }],
  subtotal: 480,
  impuestos: 0,
  retenciones: 0,
  total: 480
}

describe('ordenCompraPdf', () => {
  it('genera un PDF válido con folio y totales', async () => {
    const buf = await generarOrdenPdf(orden)
    expect(Buffer.isBuffer(buf)).toBe(true)
    expect(buf.subarray(0, 4).toString()).toBe('%PDF')
    expect(buf.length).toBeGreaterThan(1000)
    const texto = buf.toString('latin1')
    expect(texto).toContain('OC-TEST-001')
    expect(texto).toContain('Ratón')
  })
})
```

- [ ] **Step 2: Correr y ver fallar**

Run: `npm test -- --testPathPattern="ordenCompraPdf"`
Expected: FAIL — Cannot find module `../emails/ordenCompraPdf.js`

- [ ] **Step 3: Instalar pdfkit**

Run: `npm install pdfkit`
Expected: agrega `"pdfkit"` a package.json dependencies sin errores.

- [ ] **Step 4: Implementar `generarOrdenPdf`**

En `src/emails/ordenCompraPdf.js` (ESM `import PDFDocument from 'pdfkit'`):

- `new PDFDocument({ margin: 40, size: 'LETTER', compress: false })` — **`compress: false` es requisito del test** (permite buscar el texto en los bytes).
- Promise que resuelve `Buffer.concat(chunks)` en el evento `end`.
- Contenido: título `Orden de Compra {folio}`; líneas Fecha / Entrega (`fechaEntrega || '—'`) / Proveedor / Moneda; tabla con encabezados `Descripción | Cant. | Precio | Total` y columnas en x = 40, 310, 380, 470 (anchos 260/60/80/80, página LETTER con margen 40); fila por concepto; bloque de totales (Subtotal, Impuestos, Retenciones, **Total**); pie `Documento generado desde el sistema de Órdenes de Compra`.
- Formato monetario: `Number(v).toLocaleString('es-MX', { style: 'currency', currency: moneda })`.

- [ ] **Step 5: Correr y ver pasar**

Run: `npm test -- --testPathPattern="ordenCompraPdf"` → PASS
Run: `node --check src/emails/ordenCompraPdf.js` → sin salida

---

### Task 2: Plantilla de correo + registro en index.js

**Files:**
- Create: `src/emails/templates/ordenCompra.template.js`
- Modify: `src/emails/index.js` (imports, `templateFns`, `validateEmailData`, destructure, `message`)
- Test: `src/__tests__/ordenCompraTemplate.test.js`
- Modify: `src/__tests__/appViews.test.js` (bloque `ordenes view`)

**Interfaces:**
- Consumes: Task 1 solo para el shape de datos (compartido).
- Produces:
  - `ordenCompraTemplate({ folio, data }) => { from, subject, html }`
  - `enviarCorreo({ type: 'ordenCompra', email, folio, nombre?, data, attachments })` — `attachments: [{ filename: string, content: Buffer }]` viaja a nodemailer.
  - `data` shape (lo consume Task 3):
    ```js
    { proveedor, fechaOrden, fechaEntrega, condicion, moneda,
      conceptos: [{ descripcion, cantidad, precioUnitario, total }],
      subtotal, impuestos, retenciones, total }
    ```

- [ ] **Step 1: Escribir el test fallido**

`src/__tests__/ordenCompraTemplate.test.js`:

```js
import { describe, expect, it } from '@jest/globals'
import { ordenCompraTemplate } from '../emails/templates/ordenCompra.template.js'
import { enviarCorreo } from '../emails/index.js'

describe('ordenCompra template', () => {
  it('arma asunto con folio y html con proveedor y total', () => {
    const t = ordenCompraTemplate({
      folio: 'OC-TEST-009',
      data: {
        proveedor: 'Esteren',
        fechaOrden: '2026-12-16',
        fechaEntrega: null,
        condicion: 'Contado',
        moneda: 'MXN',
        conceptos: [{ descripcion: 'Ratón', cantidad: 2, precioUnitario: 20, total: 40 }],
        subtotal: 40, impuestos: 0, retenciones: 0, total: 40
      }
    })
    expect(t.subject).toContain('OC-TEST-009')
    expect(t.html).toContain('Esteren')
    expect(t.html).toContain('Ratón')
    expect(t.html).toContain('Total')
    expect(t.from).toBeTruthy()
  })

  it('valida campos requeridos antes de tocar SMTP', async () => {
    await expect(enviarCorreo({ type: 'ordenCompra', email: 'a@b.c' })).rejects.toThrow(
      'Faltan campos'
    )
    await expect(enviarCorreo({ type: 'noexiste', email: 'a@b.c' })).rejects.toThrow(
      'no válido'
    )
  })
})
```

Nota: la segunda prueba NO llega a `sendMail` (validación primero) — si llega, el test cuelga/falla por SMTP y algo se rompió.

- [ ] **Step 2: Correr y ver fallar**

Run: `npm test -- --testPathPattern="ordenCompraTemplate"` → FAIL (módulo no existe)

- [ ] **Step 3: Implementar plantilla + registro**

a) `src/emails/templates/ordenCompra.template.js`:
- `export const ordenCompraTemplate = ({ folio, data }) => ({ from, subject, html })`
- `from`: copiar el mismo remitente de `solicitud.template.js`.
- `subject`: `Orden de Compra ${folio}`.
- HTML estilo plantillas existentes (header verde "Grupo LG", bloque de datos: Proveedor, Fecha, Entrega, Condición, Moneda; tabla conceptos; totales con Total en negrita; pie). Formato monetario igual que Task 1.

b) `src/emails/index.js` — cinco ediciones:
1. import de `ordenCompraTemplate`
2. `templateFns.ordenCompra = ordenCompraTemplate`
3. `validateEmailData.ordenCompra = ['email', 'folio', 'data']`
4. destructure: agregar `folio = ''` y `attachments = []`; pasar `folio` en la llamada `templateFn({...})`
5. `message`: `{ ...template, to, attachments }`

- [ ] **Step 4: Correr y ver pasar**

Run: `npm test -- --testPathPattern="ordenCompraTemplate"` → PASS

- [ ] **Step 5: Asserts estáticos en appViews (bloque `ordenes view`)**

```js
expect(read('src/emails/index.js')).toContain('ordenCompra')
expect(read('src/emails/templates/ordenCompra.template.js')).toContain('Orden de Compra')
```

Run: `npm test -- --testPathPattern="appViews"` → PASS

---

### Task 3: Endpoint backend

**Files:**
- Modify: `src/modules/compras/services/ordenes.service.js` (include + nuevo servicio)
- Modify: `src/modules/compras/controllers/ordenes.controller.js` (handler)
- Modify: `src/modules/compras/routes/ordenes.routes.js` (ruta)
- Test: `src/__tests__` — asserts estáticos en `appViews.test.js` + guards en `ordenesHttp.test.js`
- Modify: `src/__tests__/appViews.test.js`

**Interfaces:**
- Consumes: `generarOrdenPdf` (Task 1), `enviarCorreo` type `ordenCompra` con `folio`/`attachments` (Task 2), `getOrden`, `writeHistorialOrden(entidad, id, anterior, nuevo, userId, comentario, transaction?)`.
- Produces: `enviarOrdenProveedor(ordenId: number, userId: number) => Promise<{ success: true, messageId: string }>`; `POST /api/ordenes/:id/enviar-proveedor`.

- [ ] **Step 1: Asserts estáticos fallidos (appViews, bloque `ordenes view`)**

```js
expect(read('src/modules/compras/routes/ordenes.routes.js')).toContain('enviar-proveedor')
expect(read('src/modules/compras/services/ordenes.service.js')).toContain('enviarOrdenProveedor')
expect(read('package.json')).toContain('pdfkit')
```

Run: `npm test -- --testPathPattern="appViews"` → FAIL

- [ ] **Step 2: Tests de guards fallidos (ordenesHttp, DB)**

a) En el primer `it` (línea ~54), **después de crear la orden** (bloque que hace `POST /api/ordenes` y espera 201, antes de cualquier otra transición):

```js
// enviar-proveedor: guards en borrador
const envBorrador = await fetch(`${base}/api/ordenes/${orden.id}/enviar-proveedor`, {
  method: 'POST',
  headers: S
})
expect(envBorrador.status).toBe(409)
const envSinPerm = await fetch(`${base}/api/ordenes/${orden.id}/enviar-proveedor`, {
  method: 'POST',
  headers: limS
})
expect(envSinPerm.status).toBe(403)
```

b) En el segundo `it` (`handles approvals...`), **justo antes del `POST /:id/enviar`** (línea ~1137, momento en que la orden ya está `generada`):

```js
// enviar-proveedor: proveedor sin correo ->400 (antes de tocar SMTP)
const envSinCorreo = await fetch(`${base}/api/ordenes/${orden.id}/enviar-proveedor`, {
  method: 'POST',
  headers: S
})
expect(envSinCorreo.status).toBe(400)
```

Run: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="ordenesHttp"` → FAIL (404: ruta no existe aún)

- [ ] **Step 3: Implementar servicio + controller + ruta**

a) `ordenes.service.js`:
1. Imports: `enviarCorreo` de `'../../../emails/index.js'`, `generarOrdenPdf` de `'../../../emails/ordenCompraPdf.js'`, `CondicionPago` de `'../../../models/condiciones_pago.js'`.
2. `ordenInclude` → proveedor attributes: `['id', 'razon_social', 'nombre_comercial', 'correo']`.
3. Nueva función (después de `completarOrden`):
   ```js
   export async function enviarOrdenProveedor(ordenId, userId) { ... }
   ```
   - `const orden = await getOrden(ordenId, userId)` (ya valida existencia + empresa asignada).
   - `if (!['generada', 'enviada'].includes(orden.estado)) throw new ConflictError('Solo se puede enviar la orden en estado generada o enviada')`
   - `if (!orden.proveedor?.correo) throw new ValidationError('El proveedor no tiene correo registrado')`
   - `const condicion = orden.condicion_pago_id ? await CondicionPago.findByPk(orden.condicion_pago_id) : null`
   - `data` con el shape de Task 2 **más `folio: orden.folio`** (Task 1 exige folio
     dentro del objeto; la plantilla además lo recibe como parámetro aparte).
     Mapear `precio_unitario → precioUnitario`, fechas, `condicion: condicion?.nombre || null`.
   - `const pdf = await generarOrdenPdf(data)`
   - `const resultado = await enviarCorreo({ type: 'ordenCompra', email: orden.proveedor.correo, folio: orden.folio, nombre: orden.proveedor.razon_social, data, attachments: [{ filename: `OrdenCompra-${orden.folio}.pdf`, content: pdf }] })`
   - Tras envío exitoso: `writeHistorialOrden('orden_compra', orden.id, orden.estado, orden.estado, userId, 'Correo enviado al proveedor')` (insert simple; sin transacción).
   - `return { success: true, messageId: resultado.messageId }`

b) `ordenes.controller.js`: handler
```js
async enviarProveedor(req, res) {
  return success(res, await enviarOrdenProveedor(req.params.id, req.currentUser.id), 'Correo enviado al proveedor')
}
```
(+ import del servicio)

c) `ordenes.routes.js`, **después** de `/:id/completar`:
```js
ordenesRouter.post(
  '/:id/enviar-proveedor',
  requirePermission('ordenes:gestionar'),
  ordenesController.enviarProveedor
)
```

- [ ] **Step 4: Correr guards y estáticos**

Run: `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="ordenesHttp"` → PASS (3 guards)
Run: `npm test -- --testPathPattern="appViews"` → PASS
Run: `node --check` en los3 archivos modificados

---

### Task 4: Botón frontend + bump de caché

**Files:**
- Modify: `src/views/app/ordenes.ejs` (footer del modal detalle)
- Modify: `public/js/ordenes.js` (`pintarDetalle` + listener)
- Modify: `public/service-worker.js` (CACHE_NAME v39 / VERSION 1.0.39)
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**
- Consumes: `POST /api/ordenes/:id/enviar-proveedor` (Task 3).

- [ ] **Step 1: Asserts fallidos (appViews, bloque `ordenes view`)**

```js
expect(html).toContain('id="ord-enviar-proveedor"')
expect(js).toContain('ord-enviar-proveedor')
expect(js).toContain('enviar-proveedor')
```

Run: `npm test -- --testPathPattern="appViews"` → FAIL

- [ ] **Step 2: EJS — botón en el footer del modal Ver**

Dentro de `.dlg-footer`, junto a los demás (tras `#ord-recepcion`, antes de `#ord-facturar-cerrar`):

```html
<button type="button" id="ord-enviar-proveedor" style="display: none">Enviar al proveedor</button>
```

(Sin gate EJS extra: el `display` final lo controla el JS con `canManage` + estado, igual que `#ord-enviar`.)

- [ ] **Step 3: JS — visibilidad + listener**

a) En `pintarDetalle`, junto a los demás toggles (tras `#ord-completar`):

```js
const envProvBtn = document.getElementById('ord-enviar-proveedor')
if (envProvBtn) {
  envProvBtn.style.display =
    canManage && ['generada', 'enviada'].includes(o.estado) ? '' : 'none'
}
```

b) Listener (junto a los demás, ~línea 336):

```js
document.getElementById('ord-enviar-proveedor').addEventListener('click', async () => {
  const o = state.detalle
  if (!confirm(`¿Enviar la orden ${o.folio} al correo del proveedor?`)) return
  try {
    await readJson(
      await window.apiFetch(`/api/ordenes/${o.id}/enviar-proveedor`, { method: 'POST' })
    )
    toast('Correo enviado al proveedor')
    await pintarDetalle(o.id)
  } catch (error) {
    toast(error.message, false)
  }
})
```

- [ ] **Step 4: Bump del service worker**

`public/service-worker.js`: `CACHE_NAME = 'ordenes-compra-v39'`, `VERSION = '1.0.39'`.

- [ ] **Step 5: Verificar**

Run: `node --check public/js/ordenes.js` → sin salida
Run: `npm test -- --testPathPattern="appViews"` → PASS

---

### Task 5: Verificación final

- [ ] `npm run lint` → sin errores
- [ ] `npm test` → suite completa sin fallos (incluye unit tests nuevos: ordenCompraPdf, ordenCompraTemplate)
- [ ] `$env:RUN_DB_TESTS='1'; npm test -- --testPathPattern="ordenesHttp|cotizacionesHttp"` → PASS
- [ ] Prueba manual en dev: orden en estado `generada` → Ver → botón "Enviar al proveedor" → confirm → toast; verificar en logs `Correo enviado:` y llegada del correo con adjunto `OrdenCompra-OC-*.pdf` a `DEV_EMAIL` (zaragoza051@lgfrutas.com.mx).
