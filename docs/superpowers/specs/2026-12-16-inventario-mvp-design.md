# Inventario MVP — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario ("procede" sobre diseño presentado en conversación)

## Contexto y corte v1

La v1 de compras cierra en **factura aprobada**. Cuentas por pagar y tesorería quedan fuera: módulo vendible aparte o integración futura (la factura ya trae el enganche: PK UUID, folio único por empresa/proveedor, `uuid_cfdi`, emision/vencimiento, condición de pago; único ajuste futuro conocido: `aplicaciones_pago.factura_id` deberá ser UUID, no INTEGER).

Este diseño agrega la pieza faltante entre recepción y factura: **inventario de entradas**. Modelos `movimientos_inventario` e `inventario_existencias` ya existen en `src/models/` (diseño del dump original) pero **sin migración ni tablas** (verificado en `information_schema`).

## Alcance

### 1. Migración guarded `20261216410000-create-inventario.cjs`

Crea ambas tablas desde los modelos actuales:

- `movimientos_inventario`: FKs a `almacenes`, `productos`, `conceptos_recepcion`, `usuarios`; únicos existentes en modelo (`uq_movimiento_inventario_recepcion` sobre `concepto_recepcion_id`, `uq_movimiento_inventario_solicitud_etapa`); guards `tableExists`.
- `inventario_existencias`: PK compuesta `(almacen_id, producto_id)`, FKs a ambas tablas, CHECK `cantidad_existente >= 0`.
- `down`: drop en orden inverso (existencias, movimientos).
- Asociaciones en `setupAssociations`: movimiento→almacén/producto/concepto recepción/usuario; existencia→almacén/producto.

### 2. Entrada automática desde recepción

En `createRecepcion` (misma transacción, tras `bulkCreate` de conceptos):

- Dispara solo si concepto de orden es `tipo_concepto='producto'`, `producto.controla_inventario=true` y `cantidad_recibida > 0`. Servicios y productos sin control: sin movimiento (la recepción sigue siendo evidencia, como hoy).
- Si hay alguna línea inventariable y `data.almacen_id == null` → `ValidationError` (almacén pasa a requerido solo en este caso; recepción de servicios sigue sin almacén).
- Crea `MovimientoInventario` tipo `'entrada'`: `almacen_id`, `producto_id`, `cantidad = cantidad_recibida`, `costo_unitario_mxn = round4(precio_unitario_concepto_orden × (orden.tipo_cambio_mxn || 1))`, `concepto_recepcion_id` = concepto recepción creado, `usuario_id` = receptor.
- Upsert existencia en la misma tx: `INSERT ... ON DUPLICATE KEY UPDATE cantidad_existente += VALUES(cantidad), updated_at = NOW()`. Recepción completa o rollback total.
- El recepcionista no necesita permiso de inventario: la entrada cuelga de `recepciones:gestionar`.

### 3. Bloqueo de edición/borrado con stock (decisión A)

- `updateRecepcion`: si vienen `conceptos` o cambia `almacen_id`, y existe algún movimiento para conceptos de esa recepción → `ConflictError` 409 ("La recepción ya genero movimientos de inventario; corrija con ajustes"). Update solo de `observaciones` sigue permitido.
- `deleteRecepcion`: con movimientos → mismo 409.
- Motivo: update hoy destruye/recrea conceptos (`recepciones.service.js:262-274`); con FK a movimientos eso rompería integridad. Correcciones = ajustes manuales.

### 4. Módulo `src/modules/inventario` (API)

- `GET /api/inventario/existencias`: paginado (patrón `parseListQuery`), scope empresas del usuario (`empresaScope`), filtros `empresa_id`, `almacen_id`, búsqueda por SKU/nombre de producto; incluye almacén, producto (sku/nombre/unidad) y cantidad.
- `GET /api/inventario/movimientos`: historial read-only paginado, filtros `almacen_id`, `producto_id`, `tipo`; scope por empresa del almacén.
- `POST /api/inventario/ajustes`: solo tipos `ajuste_positivo|ajuste_negativo`. Valida almacén activo y producto de la misma empresa (activo o no: un conteo debe poder corregir stock de producto dado de baja), usuario asignado a esa empresa, cantidad >0 (Zod, máx. DECIMAL(14,2)). Negativo: lock `FOR UPDATE` de la fila existencia en tx; saldo < cantidad → 409 "Existencia insuficiente". Positivo/alta: upsert como en §2 (costo null). Comentario opcional.
- RBAC: permiso único `inventario:gestionar` para existencias, movimientos y ajustes. Seeder nuevo (patrón recepciones): permiso + rol admin. Conteo admin en tests +1.

### 5. Vista `/app/inventario`

- Tabla existencias con selectores empresa/almacén (patrón almacenes), botón Ajuste por fila (dialog: tipo, cantidad, comentario), sección historial movimientos recientes.
- `viewRoute('/app/inventario', 'inventario:gestionar', 'app/inventario')`; sidebar sección Compras suma `inventario:gestionar` (y `facturas:gestionar|aprobar`, olvidados en la lista de sección `sidebar.ejs:49`).
- Bump service worker v41→v42 (JS nuevo).

## Fuera de alcance (explícito)

- Salidas por consumo y `solicitudes_inventario` (surtido/traspaso entre almacenes): fase 2, diseño propio.
- Devoluciones a proveedor (tipo existe en enum, sin flujo).
- Valuación promedio ponderado y reportes contables: el costo se registra por movimiento, sin valuación automática.
- Pagos / cuentas por pagar / tesorería: add-on futuro (ver contexto).
- Adjuntos/documentos.

Existencias fase 1 = entradas ± ajustes: stock bruto; conteo físico corrige drift vía ajuste negativo/positivo.

## Verificación

- Migración: `npm run db:migrate` ×2 (2ª sin pendientes) + pins en test de migraciones (tablas existen).
- DB HTTP (suite nueva `inventarioHttp` + extensión recepción): entrada automática al recibir producto con control; servicio y producto sin control sin movimiento; almacén requerido con línea inventariable (400); parciales acumulan en misma existencia; update/delete con movimientos → 409, solo observaciones OK en update; ajuste negativo > saldo → 409; ajuste positivo crea existencia; sin permiso → 403; empresa ajena → 403/vacío según endpoint.
- No-DB: pins appViews (vista, sidebar, SW v42) + seeders conteo admin.
- Final: lint limpio, suite DB serial completa `-w 1`, rebuild `dist`, push.
