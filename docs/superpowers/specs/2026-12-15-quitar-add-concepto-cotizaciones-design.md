# Quitar "+ Agregar concepto" de cotizaciones — diseño corto

Fecha: 2026-12-15 · Aprobado: usuario (opción A)

## Por qué
Los renglones de una cotización ya llegan de la solicitud (`renderRenglones` auto-llena citados con unidad, precio estimado y producto/servicio). El botón `+ Agregar concepto` solo creaba filas **sin** `concepto_solicitud_id`, y ese camino rompe el flujo aguas abajo:

- `compromisoPresupuestal` (ordenes.service.js:505) lanza error en la última aprobación → orden y solicitud quedan pegadas.
- Sin `concepto_solicitud_id` no hay `distribuciones_centro_costo` → cero compromiso de presupuesto (trigger SQL solo hace INNER JOIN).
- Nadie lo prueba: `buildCreate` de cotizacionesHttp crea conceptos sin cita y nunca aprueba orden.

## Qué cambia
- `src/views/app/cotizaciones.ejs`: se elimina el botón `#cotizacion-add-concepto` y sus reglas CSS.
- `public/js/cotizaciones.js`: se elimina el listener del botón. `addConceptoRow` se conserva (la usan `renderRenglones` y edición).
- `src/__tests__/appViews.test.js`: assert pasa a `not.toContain('cotizacion-add-concepto')` (html y js).

## Qué NO cambia
- Backend: `concepto_solicitud_id` sigue `nullish` en el schema (los tests existentes dependen de eso). Endurecerlo es opcional futuro (opción B).
- Seguir permitido: borrar renglón (cotizar menos), cambiar producto/servicio de la fila citada (sustituto), cantidad ≤ solicitud, `+ Impuesto` por concepto.

## Enfoques considerados
- **A (elegido):** quitar el botón. UI deja de ofrecer el camino roto; backend intacto → suites verdes.
- **B:** A + exigir cita en backend. Invariante real, rompe decenas de payloads de tests.
- **C:** mantener botón y permitir sin cita en compromiso → presupuesto subcomprometido en silencio. Descartado.

## Verificación
`node --check`, `npm run lint`, appViews, suite completa.
