# Cotizaciones flujo completo — Design

Fecha: 2026-12-15
Estado: aprobado por el usuario (approach A) con rediseño visual del formulario.

## Intent

Cerrar los huecos residuales de la auditoría del módulo Cotizaciones para que el flujo
borrador → recibida → seleccionada → orden sea correcto de punta a punta, y rediseñar el
dialog de alta/edición para que sea usable (la captura actual muestra scroll horizontal,
formulario apretado, footer cortado y renglones de conceptos amontonados).

## Goals

1. **Unidad completa**: la unidad de medida viaja desde el catálogo/producto/servicio y el
   renglón citado hasta cotización y orden, incluso en conceptos agregados manualmente.
2. **Backfill histórico**: migración idempotente que rellena `unidad_medida_id` en
   `conceptos_cotizacion` y `conceptos_orden_compra` ya existentes.
3. **Editar borrador**: botón Editar en fila (solo `canManage && estado === 'borrador'`),
   reutilizando el dialog de alta contra `PATCH /api/cotizaciones/:id`.
4. **Moneda correcta**: formateo con `Intl.NumberFormat` según `cot.moneda` (MXN/USD/etc.),
   no `$` fijo.
5. **Dialog rediseñado**: header oscuro `#1a2744`, cuerpo con scroll vertical y grid 2
   columnas, conceptos en tarjetas, totales legibles, footer fijo visualmente; sin scroll
   horizontal; responsive 1 columna.

## Non-goals

- Versionado de cotizaciones (`numero_version`, `cotizacion_anterior_id`): deuda de diseño,
  se documenta pero no se implementa. Si se implementa, el unique real será
  `(solicitud_id, proveedor_id, numero_version)`, no el actual `uq_cotizacion_solicitud_proveedor`.
- PDF, comparativo entre cotizaciones, cambios en selección/recepción/órdenes.
- Cambiar contratos de API más allá de agregar `unidad_medida_id` a `/productos/opciones`
  y `/servicios/opciones` (aditivo, compatible).

## Approaches considerados

- **A (elegido)**: corrección forward-fix + migración de backfill + UI edición + rediseño.
  Deja DB consistente y repetible en cualquier ambiente.
- **B**: mismo código pero backfill como script manual; se olvida en otros ambientes.
- **C**: solo forward-fix; históricos quedan con unidad `null`.

## Diseño

### 1. Unidad de medida (forward)

- `src/modules/catalogs/services/referencias.service.js`: agregar `unidad_medida_id` a
  `attributes` de `productosOpciones` y `serviciosOpciones`.
- `public/js/cotizaciones.js`:
  - `fillRefOptions`: guardar opciones en `select._opciones` y agregar
    `data-unidad="${item.unidad_medida_id ?? ''}"` a cada `<option>`.
- Al cambiar `[data-con-ref]` (y solo en cambio explícito de usuario) fijar
  `filaConcepto.dataset.unidadId` con la unidad de la opción elegida. El prefill
  programático de `select.value` NO dispara cambio ni pisa la unidad del renglón citado
  (create) ni la almacenada (edición). Prioridad: renglón citado > producto/servicio,
  igual que el backfill.
- El payload ya envía `unidad_medida_id` (se mantiene).
- `src/modules/compras/validation/cotizacion.schema.js` y service ya aceptan el campo.
- Detalle ya muestra columna Unidad.

### 2. Backfill (migración)

Archivo nuevo `src/db/migrations/20261215000000-backfill-unidades-cotizaciones.cjs`.
`up` idempotente con guards `tableExists`:

1. Cotizaciones (prioridad: renglón citado → producto → servicio):
   ```sql
   UPDATE conceptos_cotizacion cc
   LEFT JOIN conceptos_solicitud cs ON cs.id = cc.concepto_solicitud_id
   LEFT JOIN productos p ON p.id = cc.producto_id
   LEFT JOIN servicios s ON s.id = cc.servicio_id
   SET cc.unidad_medida_id = COALESCE(cs.unidad_medida_id, p.unidad_medida_id, s.unidad_medida_id)
   WHERE cc.unidad_medida_id IS NULL
     AND COALESCE(cs.unidad_medida_id, p.unidad_medida_id, s.unidad_medida_id) IS NOT NULL
   ```
2. Órdenes (desde la cotización ya corregida):
   ```sql
   UPDATE conceptos_orden_compra co
   JOIN conceptos_cotizacion cc ON cc.id = co.concepto_cotizacion_id
   SET co.unidad_medida_id = cc.unidad_medida_id
   WHERE co.unidad_medida_id IS NULL AND cc.unidad_medida_id IS NOT NULL
   ```

`down`: no-op (backfill de datos), retorna resolved. Debe correr dos veces sin cambios
(segunda corrida actualiza 0 filas).

### 3. Editar borrador

- Fila: `<button data-editar="${id}">` solo si `canManage && estado === 'borrador'`
  (junto a Eliminar).
- `state.editingId = null`. Refactor: `openForm(cotizacion|null)` carga opciones
  (solicitudes/proveedores/condiciones/monedas), precarga cabecera y conceptos, y muestra
  dialog. `openCreate()` = `openForm(null)`; `openEdit(id)` obtiene detalle y llama
  `openForm(cot)`.
- Edición: título "Editar cotización"; selects Solicitud y Proveedor deshabilitados (PATCH
  no los acepta). Si la solicitud o el proveedor ya no aparecen en los endpoints de
  opciones (solicitud salió del flujo, proveedor inactivo), inyectar una opción con los
  datos del detalle (`folio` y `razon_social`) para que el select deshabilitado muestre el
  valor correcto; el preview de renglones se oculta en edición (los conceptos ya están en
  las tarjetas). Prefill de fechas, número, días, condición, moneda, tipo de cambio,
  conceptos (`addConceptoRow` con tipo, ref, descripción, cantidad, precio,
  `unidad_medida_id`, `concepto_solicitud_id` e `impuestos` mapeados desde
  `impuestosDetalle`), sin renglones duplicados; `syncTipoCambio()`; precios de referencia
  cargados con el proveedor.
- Submit: si `state.editingId` → `PATCH /api/cotizaciones/:id` con cabecera (sin
  solicitud/proveedor) + `conceptos`; si no → `POST`. Toast y `load()` igual.
- Listener `[data-editar]` en tbody.

### 4. Moneda

- `money(value, moneda = 'MXN')` con
  `new Intl.NumberFormat('es-MX', { style: 'currency', currency: moneda }).format(...)`.
- Usar `cot.moneda` en detalle, conceptos e historial-totales; `row.moneda` en lista.
- Sugerencias de precio conservan número + código de moneda (ya lo hacen).

### 5. Rediseño dialog (EJS con `<style>` scoped, patrón `#solicitud-dialog`)

Estructura:

```
<dialog id="cotizacion-dialog">
  <div class="dlg-header"><h3 id="cotizacion-dialog-title">Nueva cotización</h3><button class="dlg-close">×</button></div>
  <form id="cotizacion-form">
    <div class="dlg-body">
      <div class="form-grid">
        solicitud (full), renglones preview (full), proveedor, número, fecha, vigencia,
        entrega, condición, moneda, tipo de cambio
      </div>
      <fieldset> Conceptos
        tarjetas .concepto-card con grid: tipo+ref, descripción full, cantidad+precio,
        impuestos, botones
        + Agregar concepto
        barra de totales (subtotal, impuestos, retenciones, total)
      </fieldset>
    </div>
    <div class="dlg-footer"><button cancelar><button submit>Guardar</button></div>
  </form>
</dialog>
```

Reglas visuales:

- Width `min(900px, 95vw)`, `max-height: 90vh`, sin `overflow-x`.
- `.dlg-body { max-height: 70vh; overflow-y: auto; }`.
- Grid 2 columnas con `.full` para campos anchos; `gap: 12px 20px`.
- Inputs/selects full-width, borde `#ced4da`, radius 6, focus azul.
- `.concepto-card`: borde `#dee2e6`, radius 8, padding 12, fondo `#fff`, separación 10px.
- Impuestos en `.impuestos-caja` con flex wrap; sin desbordar.
- Totales: barra `#f8f9fa` con bordes, tipografía tabular.
- Footer `display:flex; justify-content:flex-end; gap:10px; padding:14px 24px`.
- `@media (max-width: 640px)`: grid 1 columna, botones full-width.
- Mantener todos los IDs que usa el JS (`cotizacion-solicitud`, `-proveedor`, `-numero`,
  `-fecha`, `-vigencia`, `-dias`, `-condicion`, `-moneda`, `-tc`, `-renglones`,
  `-conceptos`, `-add-concepto`, `-cancelar`, `live-subtotal|impuestos|retenciones|total`).

Detalle existente no se rediseña (solo gana Unidad, ya hecho).

### 6. Tests

- `appViews.test.js` (cotizaciones): asserts de `data-editar`, `openEdit`, título
  dinámico, `dlg-header`, `concepto-card`, `unidad_medida_id` en opciones.
- `catalogsHttp.test.js`: opciones devuelven `unidad_medida_id` (aditivo).
- `cotizacionesHttp.test.js`: ya cubre unidad en create; se mantiene. Añadir cobertura de
  PATCH conceptos + unidad si falta.
- Migración: correr `npm run db:migrate` dos veces (idempotencia) en verificación final.
- Suite completa + lint + `node --check` + DB `cotizacionesHttp`.

## Riesgos

- Nombres de columnas en backfill (verificar `productos.unidad_medida_id`,
  `servicios.unidad_medida_id`; existen por asociaciones).
- Deshabilitar select Solicitud/Proveedor: los valores no se incluyen en FormData, pero el
  payload se construye a mano; no afecta.
- Prefill de impuestos: `impuestoRow` espera `codigo_impuesto`, `tipo_impuesto`,
  `tipo_factor`, `tasa_cuota`, `base` — mapear desde `impuestosDetalle`.
- Cache de service worker puede servir JS viejo; usuario debe recargar duro.

## Deferred

- Versionado de cotizaciones (ver Non-goals).
- `money()` en vistas de otros módulos (fuera de alcance).
