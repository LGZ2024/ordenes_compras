# Solicitud directa sin cotización + reparto por producto

Fecha: 2026-12-17 · Estado: aprobado en enfoque (cotización interna), pendiente aprobación final

## Intención

Dos cambios en el módulo de Solicitudes de compra (`src/views/app/solicitudes.ejs`):

1. **Distribución por centro de costo por producto agregado**: hoy el alta captura un único reparto global que se replica a todos los conceptos. Cada concepto debe tener su propio reparto (% por centro, suma 100) desde el alta.
2. **Dos flujos de solicitud**:
   - **Con cotización** (actual): sin proveedor; el precio estimado puede ser cero/nulo (el precio real se captura en la cotización).
   - **Directa sin cotización**: se selecciona proveedor y se captura precio en la solicitud; no pasa por cotización y va directo a orden de compra.

## Estado actual (relevante)

- Backend ya modela reparto **por concepto** (`distribuciones_centro_costo.concepto_solicitud_id`); el detalle de solicitud ya edita reparto por concepto. Solo el alta usa reparto global replicado.
- Al aprobar, `reservarPresupuestoSolicitud` exige `precio_estimado` en todos los conceptos y reserva por % de centro.
- La orden exige cotización seleccionada: `ordenes_compra.cotizacion_id` y `conceptos_orden_compra.concepto_cotizacion_id` son NOT NULL. Recepción, factura (cadena concepto_cotización → concepto_solicitud → distribuciones) y presupuesto cuelgan de esa cadena.

## Enfoque elegido: cotización interna seleccionada

Para la solicitud directa, al generar la orden se crea una **cotización interna** en estado `seleccionada` (proveedor y precios de la solicitud) y se reutiliza intacto el flujo actual de orden → recepción → factura → pago. No se modifican FKs de orden/conceptos ni la cadena de distribución de factura.

Alternativas descartadas:

- **Orden sin cotización** (nullable `cotizacion_id`): más invasivo; obliga a adaptar recepción/factura/reparto que hoy asumen `concepto_cotizacion_id`.
- **Solo UI por producto**: no cumple el flujo directo.

## Diseño

### Datos (migración)

- `solicitudes_compra.requiere_cotizacion` BOOLEAN NOT NULL DEFAULT 1.
- `solicitudes_compra.proveedor_id` INT NULL FK → proveedores (solo directa).
- Modelo `SolicitudCompra`: campos nuevos + `belongsTo(Proveedor, as: 'proveedor')`; incluir proveedor en detalle/lista donde aplique.

### Validación (schema)

- `requiere_cotizacion` opcional en create/update (default true = comportamiento actual).
- Directa (`requiere_cotizacion=false`): `proveedor_id` obligatorio; cada concepto con `precio_estimado > 0`.
- Con cotización: `proveedor_id` debe venir vacío (se limpia); `precio_estimado` nullable (0/nulo permitido).

### Servicios

- **Crear/editar solicitud**: persistir bandera y proveedor (proveedor activo; producto/servicio de la empresa como hoy). Reparto por concepto: si el payload trae `conceptos[].distribuciones`, se valida (suma 100, sin centro duplicado por concepto) y se persiste por concepto; si no, se mantiene el comportamiento global actual (compatibilidad detalle/edición). `solicitud.centro_costo_id` = primer centro del primer concepto.
- **Aprobar**: con cotización y precio nulo/cero → no reserva ese concepto (monto 0) en vez de error. Directa reserva igual que hoy (precio obligatorio).
- **Cotizar**: `assertSolicitudCotizable` rechaza solicitudes directas (409).
- **Orden directa**: nuevo endpoint/flujo `POST /api/ordenes/desde-solicitud` (o rama en opciones de órdenes): solo para solicitud directa aprobada/en estado apto; en una transacción crea cotización interna `seleccionada` (número `DIRECTA-<folio solicitud>`, moneda/tipo de cambio desde la estimación del primer concepto, conceptos espejo de la solicitud con `precio_unitario = precio_estimado`), marca la solicitud `proveedor_seleccionado` y genera la orden con la lógica actual (cantidades completas; sin impuestos — el IVA se captura en cotización o en el editor de factura ya existente). Unico por solicitud: si ya existe orden para la solicitud, 409.
- **Opciones de órdenes (UI)**: incluir solicitudes directas aprobadas (sin cotización) junto a las de proveedor seleccionado; la UI llama al flujo directo para ellas y al actual para las de cotización.

### UI Solicitud (`solicitudes.ejs` / `solicitudes.js`)

- Selector **Flujo**: «Con cotización» / «Directa sin cotización».
  - Directa: aparece **Proveedor** (requerido) y Precio est. pasa a requerido > 0.
  - Con cotización: Proveedor oculto; Precio est. opcional (placeholder/precio 0neutro).
- **Reparto por producto**: se elimina el fieldset global del alta; cada fila de concepto incluye su mini-reparto (centro + % + Quitar + «+ Centro»), con valor por defecto 100% en el centro principal. Totales % validados por concepto antes de Guardar. El editor por concepto del detalle no cambia.
- Detalle de solicitud: muestra flujo y proveedor cuando aplica.

### Fuera de alcance

- Impuestos en la orden directa (la cotización interna nace sin impuestos; el IVA se captura en cotización normal o en el editor de factura).
- Cambios en recepción/factura/pagos (se reutilizan vía cotización interna).

## Verificación

- Tests/schema: directa sin proveedor → 400; directa con precio 0/nulo → 400; con cotización precio nulo aprueba sin reserva; cotizar una directa → 409.
- Tests HTTP: orden desde solicitud directa crea cotización interna seleccionada + orden; reparto distinto por concepto persiste (% por concepto); suites existentes de solicitudes/cotizaciones/órdenes en verde.
- Lint/formato/build + SW bump.
