# Cotización: renglones bloqueados — diseño corto

Fecha: 2026-12-15 · Aprobado: usuario (opción 1, fijo todo)

## Por qué
La cotización responde "¿cuánto cuesta lo pedido?". Lo que es de la solicitud no cambia; solo se edita lo del proveedor.

## Regla de campos (fila de concepto)
- **Fijo (disabled):** tipo, producto/servicio (ref), descripción. La unidad sigue viniendo del renglón citado (ya no hay cambio de ref → no se pisa).
- **Editable:** cantidad (≤ solicitada, validado en backend), precio, impuestos (+/quitar), y cabecera (vigencia, días, condición).
- **Se mantiene:** quitar renglón (cotizar menos), `+ Impuesto`, aplicar precio de referencia.

## Cambios
- `public/js/cotizaciones.js` → `addConceptoRow`: `disabled = true` en `[data-con-tipo]`, `[data-con-ref]`, `[data-con-descripcion]`.
- `src/__tests__/appViews.test.js`: asserts de los tres `disabled`.

## No cambia
- Backend: sin validación de producto citado vs solicitud (endurecer = opción B, aparte).
- Sustitutos: no representables en UI (decisión del usuario).
- Edición de borrador: mismos bloqueos.

## Enfoques considerados
- **1 (elegido):** fijo todo lo de la solicitud; editable solo cantidad/precio/impuestos.
- **2:** producto editable como sustituto (descripción fija). Descartado por ahora.
