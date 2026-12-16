# Cierre del módulo de compras — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario (análisis de los 9 módulos + "arreglar todo")

## Veredicto del barrido
La cadena solicitud→cotización→orden→recepción→factura→cierre está **íntegra y
cableada** (incl. presupuesto completo: reservado→comprometido→real→liberación).
No faltan eslabones; hay defectos puntuales y código muerto.

## Alcance (orden de riesgo)

1. **Bug historial al cancelar factura** — `facturas.service.js` lee
   `factura.estado` después del `update` → historial `cancelada→cancelada`.
   Fix: capturar `anterior` antes.
2. **`updateFactura` sin guards** — no revalida contra la orden (estado/cierre).
   Agregar `validarFacturaContraOrden` en update.
3. **`enviar` con cap débil** — por línea vs aprobado acumulado; alinear con
   `aprobar` (ambos cap contra recibido; enviar además contra aprobado acumulado).
4. **Recepciones**: `cantidad_rechazada` muerta → **eliminar columna**;
   `almacen_id` cablear (opcional, validado contra empresa de la orden).
5. **`precio_referencia` duplicado conceptual** → eliminar de
   productos/servicios (modelos, schemas, forms, vistas): el precio vivo es por
   proveedor (`proveedor_productos`) y la estimación vive en la solicitud.
6. **FKs de `moneda`** → agregar FK a `monedas.codigo` en tablas sin ella
   (pre-flight: valores distintos existentes deben estar en catálogo).
7. **Borrado de muerto**: `movimientos.routes.js` huérfano sin auth (¡seguridad!),
   modelos `CotizacionDocumento` y `factura_documentos` sin uso.

## Fuera de alcance
- Columnas `created_by/updated_by/deleted_by`: **vivas** (las escriben los
  `auditHooks` globales, auditHooks.test.js) — NO se tocan.
- Enum `reserva_a_compromiso`: se conserva (el motor lo soporta).
- Versionado completo de cotizaciones; whitelist ISO de moneda (evidencia: Node24 + Chrome toleran códigos).
- Módulo `pagos` (existe modelo; se inventaria, no se reescribe).

## Verificación
Suite completa serial (`RUN_DB_TESTS=1 npm test -- -w 1`: único modo determinista
hoy), lint, migraciones ×2 idempotentes, commits por tarea + push.
