# Pagos / Cuentas por pagar — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario ("ok procede pagos")

## Contexto

Compras v1 cierra en factura aprobada; CxP/Tesorería se construye ahora como módulo vendible sobre ese corte. Modelos `pagos`/`aplicaciones_pago` ya existen (diseño dump `ordenes_compras.sql:3217-3262`, triggers `:4108-4445`) pero sin migración ni tablas. Semántica espejo del dump, en servicios (sin triggers en migraciones, patrón del proyecto):

- Pago inicia `borrador`; aplicaciones solo en borrador, a facturas **aprobadas** misma empresa/proveedor/moneda.
- Procesar exige Σaplicado == monto y responsable; procesado inmutable en header.
- Cancelar desde borrador/procesado con motivo; cancelado inmutable y libera saldo (su aplicaciones no cuentan).
- Saldo factura = total − Σ aplicaciones de pagos no-cancelados (borrador ya reserva).

## Alcance

### 1. Migración `20261216800000-create-pagos.cjs` + modelo

- `pagos`: columnas del modelo; FKs empresas/proveedores/monedas(codigo)/usuarios×3; único `(empresa_id, folio)`; CHECKs dump (`monto>0`, `tipo_cambio_mxn>0`, MXN⇒tc=1). Guards `tableExists`.
- `aplicaciones_pago`: `pago_id` FK CASCADE a pagos, **`factura_id` UUID** (corrección: modelo actual dice INTEGER) FK a `facturas_proveedor.id`, único `(pago_id, factura_id)`, índice factura, CHECK monto>0.
- Modelo `aplicaciones_pago.js`: `factura_id` → `DataTypes.UUID`.
- Asociaciones: Pago→empresa/proveedor/procesadoPor/canceladoPor/creador, hasMany aplicaciones; Aplicación→pago/factura/creador; Factura hasMany aplicaciones.

### 2. Módulo API en compras (`pagos.*`, mount `/api/pagos`)

Permiso único `pagos:gestionar` en todo; seeder `20261216850000-pagos.mjs` (patrón recepciones, link admin).

- `POST /` crear borrador: empresa asignada, proveedor existe, folio `PAG-{año}-{####}` correlativo por empresa (retry ×5 tx nueva), moneda default MXN (tc=1; otra moneda exige `tipo_cambio_mxn`), método enum modelo, `created_by`=usuario. Historial `pago`.
- `GET /` listar paginado scope empresa, filtros estado/proveedor_id; `GET /:id` detalle con aplicaciones (factura: serie/folio/total/estado/fechas/moneda) y usuarios.
- `PATCH /:id` solo borrador: `fecha_pago`, `monto` (≥ Σaplicado o 409), `metodo`, `referencia_bancaria`. Empresa/proveedor/moneda/tc/folio inmutables (fuera de schema).
- `POST /:id/aplicar` `{ factura_id, monto_aplicado }`: tx locks pago→factura; valida borrador + aprobada + match empresa/proveedor/moneda (400), no duplicada (409), monto ≤ saldo factura y ≤ saldo pago (409). `created_by`=usuario.
- `DELETE /:id/aplicaciones/:aplicacionId`: solo pago borrador (si no 409).
- `POST /:id/procesar`: solo borrador y Σaplicado == monto (409 si no); setea procesado_por/fecha_procesado + historial.
- `POST /:id/cancelar` `{ motivo_cancelacion }` requerido: desde borrador/procesado; setea cancelado_por/fecha/motivo + historial.
- `GET /facturas-disponibles?empresa_id=&proveedor_id=&moneda=`: facturas aprobadas coincidentes con saldo >0 (saldo calculado excluyendo cancelados), orden vencimiento ASC, incluye saldo por aplicación/pago en respuesta de detalle cuando aplica.

### 3. Vista `/app/pagos`

- Lista (folio, proveedor, fecha, monto/moneda, estado), filtros estado, Nueva (gate gestionar vía viewRoute).
- Crear dialog: empresa, proveedor (opciones), fecha, monto, moneda (opciones; tc solo si ≠MXN), método select, referencia.
- Detalle modal: header pago, aplicaciones tabla (factura serie-folio, total factura, aplicado, saldo tras aplicar), botón Aplicar (form: factura-disponible select + monto), Quitar aplicación (borrador), Procesar (borrador), Cancelar (motivo prompt; borrador/procesado). Errores toast.
- Sidebar Compras: entrada Pagos gate `pagos:gestionar` + sección suma permiso. SW v46→v47.

## Fuera de alcance

Impacto presupuestos (cerrado en real al aprobar factura), saldo visible en vista Facturas (solo detalle pago), edición empresa/proveedor/moneda (inmutable), pagos parciales a medias… (aplicación parcial a factura sí: pago puede cubrir parte; procesar exige pago totalmente aplicado, factura puede quedar con saldo), adjuntos de pago (`pago_documentos` futuro), conciliación bancaria/tesorería avanzada, CFDI de pago (Complemento de Pagos SAT).

## Verificación

- Migración ×2 + pins (tablas, FK factura UUID, CHECK MXN-tc).
- HTTP DB: crear (folio correlativo, tc reglas), aplicar match/saldos/duplicado/no-aprobada, quitar, editar monto < aplicado 409, procesar incompleto 409 / completo 200, cancelar libera saldo (factura vuelve disponible), procesado inmutable (aplicar/editar →409), permisos/empresa ajena, disponibles con saldo.
- No-DB: pins vista; lint; serial completa; rebuild dist; push.
