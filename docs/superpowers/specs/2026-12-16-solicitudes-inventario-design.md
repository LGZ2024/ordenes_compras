# Solicitudes internas de inventario (Flujo B) — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario (opción A manual ya construida; B con **centro único**, fiel al dump — distribución multi-centro estilo compras queda extensión futura)

## Contexto

Salidas manuales (A) ya operan. B agrega el flujo autorizado sobre los modelos originales `solicitudes_inventario` + `solicitudes_inventario_detalle` (diseño del dump `src/db/schema/ordenes_compras.sql:2985-3052,4448-4860`), hoy sin tablas. Reglas duras del dump que este diseño espeja en servicios (el proyecto no crea triggers en migraciones):

- CHECK tipo: `consumo_interno` → destino NULL + centro NOT NULL · `traspaso` → destino NOT NULL ≠ origen + centro NULL.
- Transiciones: `pendiente_aprobacion → aprobada|rechazada|cancelada`; `aprobada → en_transito|completada|completada_parcial|cancelada`; `en_transito → completada|completada_parcial`. Cerradas inmutables.
- Único `(detalle, etapa)` en movimientos: un solo surtido y una sola recepción por detalle (despacho parcial = cantidad menor en ese único evento, no despachos múltiples).

## Alcance

### 1. Migración `20261216700000-create-solicitudes-inventario.cjs`

Tablas desde modelos, con FKs del dump (empresas, almacenes origen/destino, centros_costos, usuarios×4 en header; solicitudes/productos en detalle; CHECK tipo del dump; CHECK cantidad>0 detalle; índice empresa+estado), guards `tableExists`. Agrega FK `movimientos_inventario.solicitud_inventario_detalle_id → solicitudes_inventario_detalle.id` (guarded; columna ya existe desde MVP). Asociaciones: header→empresa/almacén origen/destino/centro/solicitante/decidió/despachó/recibió (aliases), detalle→solicitud/producto, movimiento→detalle (`solicitudDetalle`).

### 2. Módulo API `src/modules/inventario` (archivos `solicitudes-inventario.*`)

Rutas bajo `/api/inventario/solicitudes`, helper interno por función en `services/solicitudes-inventario.service.js`:

- `POST /` (permiso `inventario:solicitar`): valida empresa asignada; origen activo de la empresa; por tipo: consumo exige centro activo de la empresa y destino null; traspaso exige destino activo ≠ origen misma empresa y centro null (presente → 400). Detalles ≥1: producto **activo, inventariable, de la empresa**, cantidad >0, sin duplicados. Folio `INV-{año}-{####}` correlativo **por empresa** (máx+1 tras `empresa_id`+LIKE, retry ×5 en tx nueva patroneando solicitudes de compra; único compuesto `(empresa_id, folio)`). Estado inicial `pendiente_aprobacion`, `solicitante_id/created_by` = usuario. Historial `solicitud_inventario` creado.
- `GET /` y `GET /:id` (cualquiera de `inventario:solicitar|gestionar`): listado paginado scope empresa (filtros estado/tipo/almacén), detalle con almacenes, centro, productos/unidades, usuarios de cada campo, **movimientos surtido/recepción por detalle** para inputs de dialogs.
- `POST /:id/aprobar` y `POST /:id/rechazar` (`inventario:gestionar`; lock UPDATE; solo desde `pendiente_aprobacion`; rechazo exige `motivo_rechazo`; setea `decidido_por/updated_by`, fecha_decision = now). Desde otro estado → 409.
- `POST /:id/despachar` (`inventario:gestionar`; lock; solo `aprobada`): body `detalles: [{ detalle_id, cantidad }]` — omitidos = 0; presente debe ser >0 y ≤ `cantidad_solicitada`; al menos uno >0. Por cada detalle: `descontarExistenciaEnTx` refactor compartido (salir a helper exportado en inventario.service.js) tipo `'salida'`, `detalleId`, `etapa='surtido'`, `centroCostoId` = centro header (consumo) o null (traspaso), costo null. Saldo insuficiente en cualquier línea → 409, rollback total. Resultado: consumo → `completada` si todo surtido == solicitado en cada detalle, si no `completada_parcial`; traspaso → `en_transito`. Setea despachado_por/fecha_despacho + historial.
- `POST /:id/recibir` (`inventario:gestionar`; lock; solo traspaso `en_transito`): cantidades ≤ cantidad **surtida** de su movimiento (omitido = surtida); movimiento `'entrada'` destino, `etapa='recepcion_traspaso'`, costo = costo del movimiento surtido (hoy null), vía `sumarExistencia`. Estado: `completada` si recibido == surtido en todos, si no `completada_parcial`. Setea recibido_por/fecha_recepcion + historial.
- `POST /:id/cancelar` (`inventario:gestionar`; solo `pendiente_aprobacion|aprobada` sin movimientos): exige `motivo_cancelacion`; setea updated_by. En otro estado/con movimientos → 409.
- Sin update/delete: modelo marca header inmutable; corrección = cancelar + nueva (detalle editable en pendiente queda fuera de MVP B, igual que en compras se edita — decisión de alcance, no del dump).

### 3. Permisos y seeder

- Nuevo `inventario:solicitar` (crear solicitudes internas). `inventario:gestionar` (existente): aprobar/rechazar/despachar/recibir/cancelar. Listar/ver: cualquiera de los dos.
- Seeder `20261216650000-inventario-solicitudes.mjs`: permiso solicitar + link admin (patrón MVP).
- `/api/productos/opciones` suma atributo `controla_inventario` (aditivo) para que la vista deshabilite no-inventariables.

### 4. Vista `/app/inventario-solicitudes`

- Lista paginada con filtros estado/tipo; botón Nueva (gate solicitar vía `data-can-*` en EJS: crear visible solo con solicitar).
- Dialog crear: tipo toggle muestra/oculta destino vs centro; almacenes opciones de la empresa (endpoint ya any-of), centros opciones, renglones dinámicos producto (opciones empresa, no-inventariables deshabilitados) + cantidad.
- Detalle modal: grid info (folio, tipo, estados, almacenes, centro, solicitante/decidió/despachó/recibió), renglones con surtido/recibido por línea, historial; botones según estado+permiso: Aprobar/Rechazar (rechazo pide motivo prompt), Despachar (dialog cantidades prefill solicitada), Recibir (dialog prefill surtida), Cancelar (motivo prompt). Éxito → refresca detalle+lista; errores toast (detalle intacto).
- Sidebar Compras: entrada Inventario solicitudes gate any(`solicitar|gestionar`), sección suma ambos permisos. SW v45→v46.

## Contexto distribución (compras, no cambia)

La distribución multi-centro hoy vive **por concepto de solicitud de compra** (`distribuciones_centro_costo`: concepto + centro + %, suma 100): se captura en form y se edita por renglón en detalle; al aprobar reserva, al generar orden compromete y al aprobar factura pasa a real — cada etapa reparte el monto del concepto (vía cita concepto_solicitud) por esos %. B no replica eso: centro único por CHECK del dump; distribución en consumo interno = extensión futura (tabla por detalle + partir surtido, requiere soltar único `(detalle, etapa)`).

## Fuera de alcance

Edición de solicitudes/detalle tras crear; despachos/recepciones múltiples por detalle; traspaso con centro; valuación promedio (costos null); impacto presupuesto de consumo interno (dump no lo define: imputación solo vía centro del movimiento); pagos/CxP; adjuntos.

## Verificación

- Migración: migrate ×2 + pins tablas/FK/CHECK tipo (insert crudo consumo sin centro debe fallar CHECK).
- HTTP DB: crear consumo/traspaso válidos e inválidos (reglas CHECK espejo); aprobar/rechazar (motivo); despachar total/parcial/saldo-insuficiente-atómico; recibir traspaso total/parcial; cancelar con/sin movimientos; transiciones inválidas 409; permisos solicitar vs gestionar y empresa ajena; regresión salidas manuales/A.
- No-DB: pins vista; lint; suite serial completa; rebuild dist; push.
