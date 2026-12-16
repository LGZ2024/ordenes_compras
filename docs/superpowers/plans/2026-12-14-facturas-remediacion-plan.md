# Facturas Remediation (BAC) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. No subagents: `cavecrew-*` falla en este entorno (`Model not found: haiku`).

**Goal:** Dejar operativa la cadena de facturas de proveedor de punta a punta (crear borrador con líneas reales → editar → enviar → aprobar/rechazar/cancelar → gasto real en presupuesto → cierre de facturación de OC con liberación de residual), con RBAC, UI y pruebas HTTP reales.

**Architecture:** Reconciliar BD/modelos/rutas/UI sobre el diseño ya aprobado (Alcance A). Modelos canónicos únicos en `src/models/`, servicio transaccional app-side sin triggers, rutas con `authenticate`/`loadActiveUser`/`requirePermission`/`validateSchema`, UI EJS shell + JS IIFE sin imports, pruebas HTTP con app Express local + `fetch` (sin `supertest`) y `RUN_DB_TESTS=1`.

**Tech Stack:** Node.js ESM, Sequelize v6, MariaDB 10.4, Zod, Express, EJS, Jest, oxlint/oxfmt.

**Spec:** `docs/superpowers/specs/2026-12-14-facturas-design.md` (sección "Remediación 2026-12-14 (BAC)")

---

## Global Constraints

- No instalar `supertest` (falla `qs@^6.17.1`); usar `express` local + `fetch` como `src/__tests__/ordenesHttp.test.js:27`.
- Agregar migración correctiva `20261214000003-reconcile-facturas-schema.cjs`. Excepción fresh-install: corregir `20261214000000-create-facturas.cjs` (columna `concepto_orden_id` `INT` + FK a `conceptos_orden_compra`, no UUID→`ordenes_compra`) y `20261214000002-fix-fk-conceptos-factura.cjs` (guard si FK ya correcta), porque una BD limpia falla en 000000/000002 por tipos incompatibles. BD viva ya las tiene registradas; no se re-ejecutan.
- No triggers en BD; paridad app-side. Migración `up` idempotente; `down` fail-closed.
- Modelos canónicos solo en `src/models/`; borrar duplicados `src/modules/compras/models/*`.
- Servidor nunca confía en totales/estado del cliente; respuestas `success/created/updated/paginated` de `src/shared/utils/response.js`.
- Errores: validación/cantidades → 400 (`ValidationError`); estado/duplicado → 409 (`ConflictError`); no encontrado → 404; empresa/permiso → 403; auth → 401.
- Locks en todo flujo: orden (`FOR UPDATE`) → factura → conceptos → presupuestos. `transaction.LOCK.UPDATE` (nunca `.PUT`), `sequelize.transaction` (no `FacturaProveedor.sequelize`), `Op` importado.
- Movimientos de factura usan `entidad='orden'`, `entidad_id=orden.id`, `orden_compra_id=orden.id`; `registrarMovimiento` firma actual: `{presupuesto_id, tipo, entidad, entidad_id, monto, usuario_id, orden_compra_id?, comentario?}`.
- Datos demo de facturas deben tener UUIDs válidos y líneas ligadas a conceptos reales de OC; seeders idempotentes.
- No commitear salvo pedido explícito del usuario.
- Comandos de verificación (PowerShell): `npm run db:migrate`, `npm run db:seed`, `$env:RUN_DB_TESTS='1'; npm test -- <archivo>`, `npm test`, `npm run lint`, `npm run format:check`, `npm run build:prod`.

---

## Task 1: Migración correctiva de esquema

**Files:**
- Create: `src/__tests__/facturasMigrations.test.js`
- Create: `src/db/migrations/20261214000003-reconcile-facturas-schema.cjs`
- Modify: `src/db/migrations/20261214000000-create-facturas.cjs` (fresh-install fix: `concepto_orden_id` INTEGER y FK a `conceptos_orden_compra`; sin FK a `ordenes_compra`)
- Modify: `src/db/migrations/20261214000002-fix-fk-conceptos-factura.cjs` (guard idempotente; si columna sigue UUID, `changeColumn` a INTEGER antes de crear FK)
- Modify: `src/models/historial_estados.js` (solo lectura en esta tarea si se requiere para expectativas)

**Interfaces:**
- Produces: columnas y FKs esperadas por modelos/servicios:
  - `facturas_proveedor`: `moneda CHAR(3) NULL`, `tipo_cambio_mxn DECIMAL(18,8) NULL`, `motivo_rechazo TEXT NULL`, `motivo_cancelacion TEXT NULL`, `revisado_por INT NULL`, `fecha_revision DATETIME NULL`, FK `orden_compra_id → ordenes_compra.id`, FK `revisado_por → usuarios.id`, índice `idx_facturas_orden (orden_compra_id)`, unique `uq_factura_uuid_cfdi (uuid_cfdi)`.
  - `conceptos_factura`: `concepto_orden_id INT NULL` FK a `conceptos_orden_compra.id`; `concepto_orden_impuesto_id INT NULL` FK a `conceptos_orden_impuestos.id`.
  - `conceptos_factura_impuestos`: `concepto_orden_impuesto_id INT NULL` FK a `conceptos_orden_impuestos.id`; `naturaleza ENUM('traslado','retencion') NOT NULL DEFAULT 'traslado'`; unique `uq_concepto_factura_tipo_impuesto` reemplazado por `(concepto_factura_id, tipo_impuesto, naturaleza)`.
  - `historial_estados`: `entidad_uuid CHAR(36) NULL`; `entidad_id` nullable.

- [ ] **Step 1: Escribir test de migración (RED).** En `facturasMigrations.test.js` usar `describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip` (patrón `recepcionesMigrations.test.js`). Importar migración `20261214000003-reconcile-facturas-schema.cjs`. Afirmar con `information_schema.COLUMNS`/`KEY_COLUMN_USAGE`/`SHOW INDEX`/`CHECK_CONSTRAINTS`:
  - todas las columnas/tipos/FKs/índices arriba;
  - `conceptos_factura.concepto_orden_id` y `concepto_orden_impuesto_id` son `int(11)`;
  - `historial_estados.entidad_id` es nullable y `entidad_uuid` es `char(36)`;
  - cero triggers en tablas de facturas;
  - `migration.up(queryInterface)` dos veces no lanza y conserva columnas; `migration.down(queryInterface)` rechaza con `/Rollback manual/`.
- [ ] **Step 2: Ejecutar test y confirmar fallo por módulo inexistente:** `$env:RUN_DB_TESTS='1'; npm test -- facturasMigrations.test.js`.
- [ ] **Step 3: Implementar migración.** `module.exports = { async up(queryInterface), async down() }`. Helpers idempotentes con `information_schema`/`describeTable`/`showIndex`:
  - agregar columnas faltantes (solo si no existen); normalizar antes de constraints: `UPDATE facturas_proveedor SET moneda='MXN' WHERE moneda IS NULL`, `tipo_cambio_mxn=1` si null, `UPDATE conceptos_factura_impuestos SET naturaleza='traslado' WHERE naturaleza IS NULL`;
  - para cambiar tipos, primero limpiar valores no numéricos: `UPDATE conceptos_factura SET concepto_orden_impuesto_id=NULL WHERE ...` y equivalente en impuestos; luego `changeColumn` a `INTEGER` solo si el tipo actual no empieza con `int`;
  - agregar FKs/índices/unique solo si no existen (nombres: `fk_facturas_orden_compra`, `fk_facturas_revisado_por`, `fk_conceptos_factura_concepto_orden`, `fk_conceptos_factura_concepto_orden_impuesto`, `fk_conceptos_factura_impuestos_concepto_orden_impuesto`, `idx_facturas_orden`, `uq_factura_uuid_cfdi`);
  - si existe `uq_concepto_factura_tipo_impuesto` con solo 2 columnas, dropearlo y recrearlo sobre `(concepto_factura_id, tipo_impuesto, naturaleza)`;
  - `ALTER TABLE historial_estados MODIFY entidad_id INT NULL`, agregar `entidad_uuid CHAR(36) NULL` si falta;
  - `down()` lanza `new Error('Rollback manual requerido: reconciliacion de esquema facturas no reversible automaticamente')`.
- [ ] **Step 4: Aplicar y verificar.** `npm run db:migrate` (dos veces), `$env:RUN_DB_TESTS='1'; npm test -- facturasMigrations.test.js` debe pasar. Confirmar con `mariadb_mysql_query` que no hay triggers y FKs existen. Validar fresh-install en BD temporal (`ordenes_compra_fresh_test`) aplicando `000000→000003` si el usuario DB tiene permiso `CREATE DATABASE`; si no, revisar guards de 000000/000002 y dejar constancia en el reporte.

---

## Task 2: Modelos canónicos y asociaciones

**Files:**
- Create/overwrite: `src/models/facturas_proveedor.js`, `src/models/conceptos_factura.js`, `src/models/conceptos_factura_impuestos.js`
- Modify: `src/models/historial_estados.js` (agregar `entidad_uuid`, `entidad_id` nullable)
- Modify: `src/config/modelAssociations.js` (importar y asociar modelos de facturas)
- Remove: `src/modules/compras/models/facturas-proveedor.model.js`, `conceptos-factura.model.js`, `conceptos-factura-impuestos.model.js` (mover fuera del repo si no hay tool de borrado; directorio debe quedar sin archivos)
- Create: `src/__tests__/facturasModels.test.js`

**Interfaces:**
- Exports: `FacturaProveedor`, `ConceptoFactura`, `ConceptoFacturaImpuesto` desde `src/models/*.js`.
- Asociaciones canónicas: `FacturaProveedor.belongsTo(Empresa as 'empresa')`, `Proveedor as 'proveedor'`, `OrdenCompra as 'ordenCompra'`, `CondicionPago as 'condicionPago'`, `Usuario as 'revisador'`; `hasMany(ConceptoFactura as 'conceptos')`. `ConceptoFactura.belongsTo(FacturaProveedor as 'factura')`, `belongsTo(ConceptoOrdenCompra as 'conceptoOrden')`, `hasMany(ConceptoFacturaImpuesto as 'impuestosDetalle')`. `ConceptoFacturaImpuesto.belongsTo(ConceptoFactura as 'concepto')`, `belongsTo(ConceptoOrdenImpuesto as 'conceptoOrdenImpuesto')`.
- `ConceptoFactura.prototype.getTotalLinea()` devuelve `round4(Number(base) + Number(impuestos ?? traslado ?? 0) - Number(retencion))`.

- [ ] **Step 1: Test (RED).** `facturasModels.test.js`: importar desde `src/models/`; `setupAssociations()`; verificar `FacturaProveedor.rawAttributes.id.type.key === 'UUID'`, columnas nuevas existen en `rawAttributes` (`moneda`, `tipo_cambio_mxn`, `motivo_rechazo`, `motivo_cancelacion`, `revisado_por`, `fecha_revision`); `FacturaProveedor.associations.conceptos`, `ConceptoFactura.associations.impuestosDetalle`, `ConceptoFactura.associations.conceptoOrden`, `ConceptoFacturaImpuesto.associations.conceptoOrdenImpuesto`; `ConceptoFactura.build({cantidad:2, precio_unitario:100, base:200, impuestos:32, traslado:32, retencion:10}).getTotalLinea() === 222`; `ConceptoFacturaImpuesto.rawAttributes.naturaleza` existe con default `'traslado'`.
- [ ] **Step 2: Ejecutar y ver fallo:** `npm test -- facturasModels.test.js`.
- [ ] **Step 3: Implementar modelos.** Copiar definiciones canónicas de `src/modules/compras/models/*` a `src/models/*` con:
  - `facturas_proveedor.js`: `id UUID`, `moneda STRING(3)`, `tipo_cambio_mxn DECIMAL(18,8)`, motivos `TEXT`, `revisado_por INTEGER`, `fecha_revision DATE`, `associate` no usada (asociaciones centrales); mantener hooks `beforeValidate` total derivado, `destroy` prohibido, `toJSON` sin timestamps.
  - `conceptos_factura.js`: `concepto_orden_impuesto_id INTEGER`, hook `beforeValidate` calcula `base = round4(cantidad*precio)`; `getTotalLinea` con `base/impuestos/retencion` (fallback `traslado`).
  - `conceptos_factura_impuestos.js`: `concepto_orden_impuesto_id INTEGER`, `naturaleza ENUM('traslado','retencion') default 'traslado'`; hook `beforeValidate` valida `exento ⇒ tasa_o_cuota === 0` y `!exento ⇒ tasa_o_cuota > 0`.
  - `historial_estados.js`: `entidad_uuid STRING(36) null`, `entidad_id INTEGER null`.
  - `modelAssociations.js`: importar los 3 modelos y declarar asociaciones arriba dentro de `setupAssociations()`.
  - Quitar archivos duplicados de `src/modules/compras/models/`.
- [ ] **Step 4: Verificar:** `npm test -- facturasModels.test.js`.

---

## Task 3: Schemas Zod y calculadora pura de importes

**Files:**
- Modify: `src/modules/compras/validation/factura.schema.mjs`
- Create: `src/modules/compras/services/facturas.calc.js`
- Modify: `src/__tests__/facturasSchema.test.js`
- Create: `src/__tests__/facturasCalc.test.js`

**Interfaces:**
- `createFacturaSchema` acepta: `{empresa_id, proveedor_id, orden_compra_id, serie, folio, uuid_cfdi?, fecha_emision, fecha_vencimiento, condicion_pago_id?, emision_tipo?, conceptos?: [{concepto_orden_id, cantidad>0, precio_unitario>0, impuestosDetalle?: [{concepto_orden_impuesto_id?, tipo_impuesto, naturaleza?, tasa_o_cuota, exento, importe?}]}]}`. Sin `estado`, `subtotal`, `impuestos`, `retenciones`, `total`. `fecha_vencimiento >= fecha_emision`; usar `idSchema` y `fechaIsoSchema` (patrón `recepcion.schema.js`).
- `updateFacturaSchema`: campos de cabecera opcionales (`serie, folio, uuid_cfdi, fecha_emision, fecha_vencimiento, condicion_pago_id, emision_tipo, conceptos`) y refine "al menos un campo"; prohíbe `estado`. `conceptos` si viene exige `min(1)`.
- `motivoSchema = z.object({ motivo: z.string().trim().min(3).max(500) })`.
- `facturas.calc.js` exporta `round4`, `round2`, `calcularLinea(concepto, {impuestosOC = []})`, `calcularTotales(lineas)`.
  - `calcularLinea`: `base=round4(cantidad*precio_unitario)`; si `impuestosDetalle` viene no vacío, recalcula cada importe del servidor; si viene vacío, copia `impuestosOC` (`tipo_impuesto: codigo_impuesto`, `naturaleza: tipo_impuesto`, `tasa = exento ? 0 : tasa_cuota`), `exento` si `tipo_factor==='exento'`; importe traslado `exento ? 0 : tipo_factor==='cuota' ? round4(cantidad*tasa) : round4(base*tasa/100)`. `traslado=Σ importes naturaleza traslado`, `retencion=Σ retenciones`, `impuestos=traslado`, `importe=round4(base+traslado-retencion)`, `totalLinea=importe`. Respeta CHECK `importe = round(cantidad*precio + impuestos - retencion,4)`. Ignora `importe` enviado por cliente y calcula.
  - `calcularTotales`: `subtotal=Σ base`, `impuestos=Σ traslado`, `retenciones=Σ retencion`, `total=round4(subtotal+impuestos-retenciones)`; devuelve también `lineas` con `impuestosDetalle` calculados.

- [ ] **Step 1: Reescribir `facturasSchema.test.js` (RED):** crear válido con `conceptos[]` y fechas; rechazar `estado`/totales cliente (schema strip o strict: usar `.strict()` para que campos desconocidos fallen), `fecha_vencimiento < fecha_emision`, cantidad 0/negativa, precio 0, UUID inválido, `conceptos` vacío en update; aceptar `motivoSchema` válido e inválido.
- [ ] **Step 2: Crear `facturasCalc.test.js` (RED):** IVA 16% (`2×100` → base 200, traslado 32, total 232), exento (0), cuota (`cantidad×tasa`), retención (`base−retencion`), redondeo 4/2, copia de impuestos OC por `tipo_factor` tasa/cuota/exento, totales factura.
- [ ] **Step 3: Ejecutar y ver fallos:** `npm test -- facturasSchema.test.js facturasCalc.test.js`.
- [ ] **Step 4: Implementar schema/calculadora** según interfaces; usar `.strict()` en objetos de entrada.
- [ ] **Step 5: Verificar:** `npm test -- facturasSchema.test.js facturasCalc.test.js`.

---

## Task 4: Fixtures de prueba + API vertical (crear/listar/ver/editar/opciones/enviar)

**Files:**
- Create: `src/modules/compras/tests/helpers/facturasFixture.js`
- Create: `src/modules/compras/controllers/facturas.controller.js`
- Overwrite: `src/modules/compras/services/facturas.service.js`
- Overwrite: `src/modules/compras/routes/facturas.routes.js`
- Modify: `src/server/server.mjs` (montar `app.use('/api/facturas', facturasRouter)`)
- Overwrite: `src/__tests__/facturasHttp.test.js`

**Interfaces:**
- Fixture `crearFixtureFacturas({estadoOrden='completada', cantidadOrdenada=10, cantidadRecibida=10, montoPresupuesto=100000})` devuelve `{empresa, empresaB, centro, unidad, producto, proveedor, usuarioAdmin, usuarioGestion, usuarioAprobador, usuarioAjeno, solicitud, conceptoOrden, orden, recepcion, presupuesto, cleanup}`; usa modelos directos + `registrarMovimiento` `comprometido` por `montoOrden×tipoCambio` (tipo cambio 1, moneda MXN); todos los nombres/usuarios con prefijos `fac-` para `cleanupFixtures`.
- App de test como `ordenesHttp.test.js:109-140`: `cookieParser`, `express.json`, `csrfProtection`, routers `usuarios`, `solicitudes`, `cotizaciones`, `presupuestos`, `ordenes`, `recepciones`, `facturas`, `errorHandler`; login con CSRF; helper `req(method,path,{body,user})`.
- Servicio exporta: `listFacturas(query, userId)`, `getFactura(id, userId)`, `createFactura(data, userId)`, `updateFactura(id, data, userId)`, `sendFactura(id, userId)`, `opcionesOrdenes(userId)`, más los de Task 5.
- Respuestas listado: `{rows,count,page,limit}` para `paginated`; filtros `estado`, `search` (serie/folio/uuid/proveedor), `orden_compra_id`; include `proveedor`, `ordenCompra`, `conceptos.impuestosDetalle`; scope empresa con `empresaScope`/`assertEmpresaAsignada`.

Reglas de create/update/send:
- Crear en transacción: lock OC `FOR UPDATE` + include `solicitud`; OC debe `enviada|completada`, `facturacion_cerrada_en IS NULL`; validar `empresa_id === solicitud.empresa_id` y `proveedor_id === orden.proveedor_id`; derivar `moneda=orden.moneda`, `tipo_cambio_mxn=orden.tipo_cambio_mxn`; `estado='borrador'`; conceptos citan `conceptos_orden_compra` de la OC (sin duplicados, cantidad ≤ ordenada); calcular con `calcularLinea` usando impuestos OC; insertar factura + conceptos + impuestos en la misma tx; unique folio/uuid → `toConflict(...,'Ya existe factura con ese folio/UUID CFDI')` → 409.
- `update`: permitido solo `borrador|rechazada`; rechazada → `estado='borrador'`, limpiar `motivo_rechazo`, `revisado_por`, `fecha_revision`; reemplaza cabecera/líneas transaccionalmente (borra hijos y recrea; conservar `id`); nunca cambia `estado` directo.
- `send`: lock factura; solo `borrador`; exige ≥1 línea y `total > 0`; valida que cada línea cantidad ≤ `SUM(cantidad_recibida)` de recepciones vivas no rechazadas de la OC y ≤ ordenada; cambia a `pendiente_revision`; escribe historial con `entidad='factura_proveedor'`, `entidad_uuid=id`, `entidad_id=null`.
- `opcionesOrdenes`: OC `enviada|completada` abiertas con scope empresa; devuelve `id, folio, proveedor, moneda, tipo_cambio_mxn, conceptos: [{id, descripcion, cantidad, precio_unitario, impuestosDetalle}]`.
- Rutas: `GET /opciones-ordenes` y `GET /` y `GET /:id` con `requirePermission` aceptando `facturas:gestionar` o `facturas:aprobar` (usar `requireAnyPermission` si existe en `src/shared/middleware/`; patrón solicitudes); `POST /`, `PATCH /:id` y `POST /:id/enviar` con `facturas:gestionar`; `validateSchema`; `POST /` responde 201.

- [ ] **Step 1: Crear fixture y esqueleto de test HTTP (RED).** Primer test: `POST /api/facturas` autenticado como `usuarioGestion` contra OC completada con 2 líneas → 201, factura `borrador`, totales calculados iguales a `facturas.calc`, conceptos/impuestos persistidos, `moneda`/`tipo_cambio_mxn` copiados. Test de `GET /` paginado y `GET /:id` con detalle; `GET /opciones-ordenes` no incluye OC borrador/cerrada. Ejecutar `$env:RUN_DB_TESTS='1'; npm test -- facturasHttp.test.js` → falla.
- [ ] **Step 2: Implementar servicio/controlador/rutas/montaje** según interfaces. Usar `sequelize.transaction`, `sequelize.query` con `replacements`, `HistorialEstado.create`, `parseListQuery`, `empresaScope`, `assertEmpresaAsignada`, `NotFoundError`, `ValidationError`, `ConflictError`, `toConflict`.
- [ ] **Step 3: Agregar tests** de rechazo: folio duplicado → 409; UUID duplicado → 409; concepto de otra OC → 400; empresa/proveedor no coinciden → 400; OC borrador o con facturación cerrada → 409; cantidad > ordenada → 400; fecha vencimiento < emisión → 400; sync totales cliente ignorados; editar borrador reemplaza líneas; editar rechazada → borrador limpia motivo; `enviar` sin líneas/`total=0` → 400; `enviar` cantidad > recibida → 400; `enviar` válido → 200 `pendiente_revision`; usuario sin permiso → 403; sin login → 401; usuario empresa ajena → 403.
- [ ] **Step 4: Verificar:** `$env:RUN_DB_TESTS='1'; npm test -- facturasHttp.test.js` verde.

---

## Task 5: Aprobar/rechazar/cancelar, presupuesto real y cierre de OC

**Files:**
- Modify: `src/modules/compras/services/facturas.service.js`
- Modify: `src/modules/compras/controllers/facturas.controller.js`
- Modify: `src/modules/compras/routes/facturas.routes.js`
- Modify: `src/__tests__/facturasHttp.test.js`

**Interfaces:**
- `approveFactura(id, userId)`, `rejectFactura(id, userId, motivo)`, `cancelFactura(id, userId, motivo)`, `cerrarFacturacionOrden(ordenId, userId)`.
- Presupuesto real: replicar `compromisoPresupuestal` de `ordenes.service.js:442-548` pero para las líneas de la factura: `ConceptoFactura.concepto_orden_id → ConceptoOrdenCompra.concepto_cotizacion_id → ConceptoCotizacion.concepto_solicitud_id → DistribucionCentroCosto`; `findPresupuestoDestino(solicitud, centroCostoId, transaction)` (mensual→anual); monto por distribución `round2((base+traslado) × orden.tipo_cambio_mxn × porcentaje/100)`; agrupar por `presupuesto_id` y llamar `registrarMovimiento({presupuesto_id, tipo:'comprometido_a_real', orden_compra_id: orden.id, entidad:'orden', entidad_id: orden.id, monto, usuario_id:userId, comentario: 'Factura '+serie+'-'+folio+' ('+factura.id+')'}, tx)`; si `registrarMovimiento` lanza, rollback total.
- Aprobar: lock orden → factura; factura `pendiente_revision`; OC `enviada|completada` sin cierre; por `concepto_orden_id` acumulado de facturas `aprobada` (incluyendo actual) ≤ `SUM(cantidad_recibida)` de `conceptos_recepcion` unidas a `recepciones` con `estado <> 'rechazada' AND deleted_at IS NULL` y `r.orden_compra_id = orden.id`; si excede → `ValidationError`. Set `estado='aprobada'`, `revisado_por=userId`, `fecha_revision=now`; historial; movimiento(s). Respuesta incluye factura actualizada y `costo_real`.
- Rechazar: solo `pendiente_revision`; motivo obligatorio; set `estado='rechazada'`, `motivo_rechazo`, `revisado_por`, `fecha_revision`; historial.
- Cancelar: permitido `borrador|pendiente_revision|rechazada`; motivo obligatorio; set `estado='cancelada'`, `motivo_cancelacion`; historial; prohibido `aprobada|cancelada` (409).
- Cerrar OC: lock `OrdenCompra` `FOR UPDATE`; `estado='completada'`; `facturacion_cerrada_en IS NULL`; sin facturas `borrador|pendiente_revision`; set `facturacion_cerrada_en=NOW()`, `facturacion_cerrada_por=userId`; residual por presupuesto con SQL:
  ```sql
  SELECT presupuesto_id,
    SUM(CASE tipo WHEN 'comprometido' THEN monto WHEN 'comprometido_a_real' THEN -monto WHEN 'liberacion_compromiso' THEN -monto ELSE 0 END) AS vivo
  FROM movimientos_presupuesto
  WHERE entidad='orden' AND entidad_id=:ordenId
  GROUP BY presupuesto_id
  HAVING vivo > 0
  ```
  Por cada fila `round2(vivo) > 0` llamar `registrarMovimiento({tipo:'liberacion_compromiso', monto:redondeado, entidad:'orden', entidad_id:ordenId, orden_compra_id:ordenId, presupuesto_id, usuario_id:userId, comentario:'Cierre facturacion OC '+orden.folio}, tx)`.
- Rutas: `POST /:id/aprobar` y `/:id/rechazar` → `facturas:aprobar` + `validateSchema(motivoSchema)` en rechazar; `POST /:id/cancelar` → `facturas:gestionar` + `motivoSchema`; `POST /ordenes/:ordenId/cerrar-facturacion` → `facturas:gestionar` (declarar ANTES de `/:id`).
- Historial de factura: helper `writeHistorialFactura(anterior, nuevo, userId, comentario, facturaId, tx)` con `entidad='factura_proveedor'`, `entidad_uuid=facturaId`, `entidad_id:null`.

- [ ] **Step 1: Tests HTTP (RED)** en `facturasHttp.test.js`:
  - Aprobar factura válida (recibido completo): 200, estado `aprobada`, `revisado_por`/`fecha_revision` set, historial `factura_proveedor` con `entidad_uuid`, presupuesto `monto_comprometido` baja y `monto_real` sube por `base+impuestos` convertido, movimiento `comprometido_a_real` con `entidad='orden'`/`entidad_id=orden.id`/`orden_compra_id=orden.id`, comentario con folio/UUID.
  - Aprobar con factura parcial (cantidad < recibida) funciona; segunda factura aprobada que excede acumulado → 400 y rollback (sin cambios factura/presupuesto/historial). Factura con exceso sobre compromiso+disponible → 400 rollback.
  - Aprobar por usuario `facturas:aprobar` sin `gestionar` → 200; usuario `gestionar` sin `aprobar` → 403; solo `aprobar` no puede crear/enviar → 403.
  - Rechazar sin motivo → 400; con motivo → 200, `rechazada`, motivo guardado; editar rechazada → borrador limpia `motivo_rechazo`, `revisado_por`, `fecha_revision`; reenviar → `pendiente_revision`.
  - Cancelar borrador/pendiente/rechazada con motivo → 200; cancelar aprobada → 409; transiciones inválidas (aprobar borrador, enviar aprobada, rechazar rechazada) → 409.
  - Cerrar OC: con factura abierta → 409; OC no completada → 409; OC completada con factura aprobada → 200, `facturacion_cerrada_en/por` set, presupuesto `monto_comprometido` queda 0, movimiento `liberacion_compromiso` por residual exacto; segundo cierre → 409; crear/editar factura tras cierre → 409.
- [ ] **Step 2: Ejecutar y ver fallos:** `$env:RUN_DB_TESTS='1'; npm test -- facturasHttp.test.js`.
- [ ] **Step 3: Implementar** servicio/controlador/rutas según interfaces, respetando orden de locks y usando `findPresupuestoDestino` exportada o duplicada en el servicio (no importar helper privado de ordenes).
- [ ] **Step 4: Verificar:** `$env:RUN_DB_TESTS='1'; npm test -- facturasHttp.test.js` verde.

---

## Task 6: UI de facturas, navegación, cierre desde OC y PWA

**Files:**
- Overwrite: `src/views/app/facturas.ejs`
- Overwrite: `public/js/facturas.js`
- Modify: `src/server/viewRoutes.js` (agregar `viewRoute('/app/facturas', ['facturas:gestionar','facturas:aprobar'], 'app/facturas')`)
- Modify: `src/views/partials/sidebar.ejs` y `src/views/app/landing.ejs` (entrada Compras "Facturas" con icono existente FA4.7, ruta `/app/facturas`)
- Modify: `public/js/ordenes.js:394-410` y `src/views/app/ordenes.ejs:123-125` (cierre llama `POST /api/facturas/ordenes/${ordenId}/cerrar-facturacion`)
- Modify: `public/service-worker.js:3-4`, `src/__tests__/appViews.test.js` (v25/1.0.24 + asserts)
- Modify: `package.json` scripts `lint`, `format`, `format:check` (agregar `public/js/facturas.js`)
- Create: `src/__tests__/facturasViews.test.js` (source tests sin DB; usar `readFileSync` patrón `appViews.test.js`)

**Interfaces:**
- `facturas.ejs`: shell completo (`DOCTYPE`, `include('../partials/head')`, `topbar`, `app-shell`, `sidebar`, `main data-view="facturas-view"`), toolbar búsqueda/estado, botón `Nueva factura` solo si `viewPermisos.includes('facturas:gestionar')`, tabla con `table-wrap`/`empty-state`/`<tbody></tbody>`, paginación, `dialog` alta/edición con selector de OC (`/api/facturas/opciones-ordenes`), cabecera fiscal y renglones; `data-can-gestionar`/`data-can-aprobar` en `<main>`; `bottom-scripts` incluyendo `/js/facturas.js`.
- `public/js/facturas.js`: IIFE como `recepciones.js`; sin `import`; usa `window.apiFetch` y Toastify; lee `data-can-gestionar`/`data-can-aprobar`; carga paginada `GET /api/facturas` (`data.data`, `data.total`, `data.page`), `GET /api/facturas/opciones-ordenes`; acciones según estado/permiso: editar (borrador/rechazada), enviar (borrador, gestionar), aprobar/rechazar (pendiente_revision, aprobar), cancelar (borrador/pendiente_revision/rechazada, gestionar), ver detalle; motivo con `prompt` y validación mínima 3; nunca llamar endpoint sin permiso; refrescar lista y mostrar errores con toast.
- Detalle incluye conceptos/impuestos, totales, motivos y botones gateados.
- Cierre en detalle OC: mostrar botón solo `orden.estado==='completada' && !orden.facturacion_cerrada_en` y `puedeGestionarFacturas`; confirmar y refrescar.

- [ ] **Step 1: Escribir `facturasViews.test.js` (RED):** asserts de shell/ids/gates en EJS, sin imports roto en JS (`!/^import /m`), contiene `/api/facturas`, `data-can-gestionar`, `data-can-aprobar`, `opciones-ordenes`, `prompt(`; `viewRoutes.js` contiene `/app/facturas`; sidebar/landing contienen `/app/facturas`; SW v25/1.0.24; `package.json` incluye `public/js/facturas.js`; `ordenes.js` contiene `cerrar-facturacion`.
- [ ] **Step 2: Ejecutar:** `npm test -- facturasViews.test.js` → falla.
- [ ] **Step 3: Implementar** EJS/JS/rutas/navegación/SW/package según interfaces; actualizar asserts esperados en `appViews.test.js` (menú Compras ×6, versión).
- [ ] **Step 4: Verificar:** `npm test -- facturasViews.test.js appViews.test.js`; `npm run lint`; `npm run format:check` (formatear con `npx oxfmt --write <archivos>` si falla).

---

## Task 7: Limpieza P1 y seeders coherentes

**Files:**
- Remove: `src/modules/compras/routes/movimientos.routes.js` (mover fuera; no montado)
- Modify: `src/modules/compras/services/presupuestos.service.js` (agregar `listMovimientosPresupuesto(presupuestoId, userId)` con lock/scope no requerido, include usuario, orden por `created_at DESC`) y `presupuestos.controller.js` (`movimientos` llama nueva función)
- Modify: `src/db/seeders/20261214000000-facturas.seed.mjs` y `20261214000001-test-data-completo.seed.mjs`: UUIDs válidos (`crypto.randomUUID()` no sirve para idempotencia: usar literales UUID v4 fijos válidos), `concepto_orden_id` = conceptos reales de la OC demo (468/469 o consultados por folio OC), `moneda`/`tipo_cambio_mxn` copiados de OC, `naturaleza` en impuestos, cantidades ≤ recibidas; factura demo sin OC se elimina o se liga a OC demo con líneas válidas; `ignoreDuplicates`/`findOrCreate`; sin `fact-A-001`/`uuid-cfdi-001`.
- Remove: `src/db/seeders/20261214000000-facturas.seed.js` (legacy muerto; mover fuera)
- Modify (datos vivos): limpiar/reemplazar filas demo inválidas (`fact-TEST-*`, `cfac-test-*`, `impu-test-*`) por datos del seeder corregido; verificar huérfanos 0.
- Create: `src/__tests__/presupuestosMovimientos.test.js` (HTTP DB: `GET /api/presupuestos/:id/movimientos` devuelve movimientos del presupuesto, 403 empresa ajena, 404 inexistente).

**Interfaces:**
- `GET /api/presupuestos/:id/movimientos` responde `success(res, rows)` con movimientos del presupuesto (tipo, monto, orden_compra_id, entidad, comentario, fecha, usuario).

- [ ] **Step 1: Tests (RED)** para movimientos de presupuesto y para seeders: actualizar/extender `facturasSeeders` assertions (si no existe, crear `catalogsSeeders`-style test o en `facturasMigrations.test.js`) verificando que tras `npm run db:seed` no hay `uuid_cfdi` inválido, toda factura demo tiene `orden_compra_id` y `moneda`, líneas citan conceptos de su OC y `naturaleza` válida; idempotencia ejecutando seeder dos veces.
- [ ] **Step 2: Implementar limpieza** y corregir seeders; ejecutar `npm run db:seed` dos veces y consultar BD para confirmar.
- [ ] **Step 3: Verificar tests:** `$env:RUN_DB_TESTS='1'; npm test -- presupuestosMovimientos.test.js facturasHttp.test.js facturasMigrations.test.js`.

---

## Task 8: Regresión final E2E y calidad

**Files:**
- Modify: tests de Tasks 1–7 según huecos detectados
- Verify: suite completa, lint, format, build, smoke browser

**Matrix mínima a confirmar en `facturasHttp.test.js`:**
- [ ] Flujo completo: crear → editar → enviar → aprobar → cerrar OC; presupuesto y movimientos exactos; historial completo.
- [ ] Rechazo → editar → reenviar → aprobar.
- [ ] Cancelación en cada estado permitido; inmutabilidad aprobada/cancelada.
- [ ] Concurrencia/duplicados: dos POST mismo folio (uno 201/otro 409), doble aprobar (uno 200/otro 409), doble cierre (uno 200/otro 409).
- [ ] RBAC: 401 sin sesión, 403 sin permiso/empresa ajena, gestión-only vs aprobar-only vs ambos.
- [ ] Validaciones de importes: totales cliente ignorados, precio/tasas reales distintos a OC aceptados dentro de cantidad recibida, exceso cantidad → 400, presupuesto insuficiente → 400 con rollback íntegro.

**Comandos finales (todos deben pasar):**
- [ ] `npm run db:migrate` (idempotente, sin errores)
- [ ] `npm run db:seed` (idempotente)
- [ ] `$env:RUN_DB_TESTS='1'; npm test`
- [ ] `npm run lint` y `npm run format:check` (si falla formato: `npx oxfmt --write` en archivos tocados)
- [ ] `npm run verify`
- [ ] `npm run build:prod`
- [ ] Smoke manual con Chrome DevTools: login admin → `/app/facturas` → crear borrador contra OC demo → enviar → aprobar → cerrar facturación en OC; revisar consola sin errores y navegación sidebar/landing.

---

## Notas de ejecución

- Antes de codificar cada tarea, leer los archivos referenciados y los tests modelo (`ordenesHttp.test.js`, `recepcionesHttp.test.js`, `recepcionesMigrations.test.js`, `solicitudes.ejs`/`solicitudes.js`) para respetar convenciones.
- Si un test DB falla por datos residuales, usar prefijos `fac-` + `cleanupFixtures` y nunca borrar datos demo productivos.
- No usar `select`/`findAll` destructurados como `[rows]`; patrón Sequelize correcto: `const rows = await Model.findAll(...)`, SQL crudo: `const [rows] = await sequelize.query(...)`.
- `findPresupuestoDestino` y la lógica de distribución deben copiarse/extraerse a helper compartido si se importa desde `ordenes.service.js` (evitar exportar funciones privadas sin test).
- Cualquier desviación del spec (p. ej. nuevo campo) actualizar primero `docs/superpowers/specs/2026-12-14-facturas-design.md`.
