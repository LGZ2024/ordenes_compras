# Cotización: sustitutos con catálogo del proveedor — diseño corto

Fecha: 2026-12-15 · Aprobado: usuario (opción 2 + filtrado + badge)

> **Reversión (2026-12-15, decisión final del usuario):** el producto/servicio vuelve a
> estar **fijo** en Conceptos — solo cantidad y precio editables. El select de producto se
> deshabilita; el badge "Sustituto" se conserva (muestra datos históricos si una cotización
> guardada traía sustituto). El filtrado por catálogo de proveedor y la reactivación de
> precios en el módulo Proveedores → Precios se mantienen.

## Por qué
`proveedor_productos` tiene PK `(proveedor, producto)` → un precio por producto por proveedor. Los "varios ratones" del proveedor son productos distintos del catálogo. En el mundo real el proveedor cotiza lo que él maneja; hay que dejarle elegir su producto sin perder la referencia a lo pedido.

## Regla
- **Fijo:** tipo y descripción (= lo pedido). **Editable:** producto/servicio, cantidad, precio, impuestos.
- Select de producto = **catálogo activo del proveedor** ∪ {producto solicitado} ∪ {producto actual (edición)}.
- Sin proveedor elegido: solo el producto solicitado.
- Unidad sigue al producto elegido (listener existente con `data-unidad`).
- Precio de referencia según producto elegido (Map existente, solo activos con precio).
- Presupuesto/OC intactos: la cita `concepto_solicitud_id` no cambia.
- **Badge "Sustituto"** visible cuando lo ofrecido ≠ lo solicitado.

## Cambios
- `public/js/cotizaciones.js`:
  - `refCatalogs` (catálogo empresa cacheado por tipo, 1 fetch) + `proveedorRefs` (filas crudas del proveedor, con `producto`/`servicio` anidados).
  - Reemplaza `fillRefOptions` por: `ensureRefCatalog`, `buildRefOptions(div, inicial)`, `refreshRefOptions()`, `updateSustitutoBadge(div)`.
  - `addConceptoRow`: ref **habilitado**, badge `data-sustituto`, `dataset.solRefId` (solicitado), valor inicial = ofrecido.
  - `loadPriceReferences`: guarda `proveedorRefs` crudo + llama `refreshRefOptions` (antes y después del fetch).
  - `openForm`: resetea `proveedorRefs`; en edición resuelve `solRefId` desde `solicitudes/opciones` (conceptos de la solicitud).
- `src/views/app/cotizaciones.ejs`: CSS `.sustituto-badge`.
- `src/__tests__/appViews.test.js`: asserts (`buildRefOptions`, `proveedorRefs`, `data-sustituto`, ref ya no disabled).

## No cambia
- Backend (sin validación producto-citado; durecer = opción B).
- `+ Impuesto`, quitar renglón, cantidad ≤ solicitada.
