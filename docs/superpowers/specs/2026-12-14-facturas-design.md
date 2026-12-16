# Diseño — Facturas de proveedor

**Fecha:** 2026-12-14
**Estado:** enfoque A y política de importes reales CFDI aprobados en conversación; pendiente confirmación del doc+plan
**Spec base:** `2026-12-10-ordenes-design.md`, `2026-12-11-recepciones-design.md` y esquema canónico `src/db/schema/ordenes_compras.sql`

## Intención y por qué

Siguiente eslabón: registrar factura real del proveedor contra OC y recepciones aceptadas, revisarla/aprobarla, reconocer gasto real en presupuesto y permitir cerrar facturación de OC para liberar compromiso sobrante. Sin ello, presupuesto permanece comprometido después de recibir/aprobar facturas.

## Estado encontrado

- El SQL canónico define `facturas_proveedor`, `conceptos_factura`, `conceptos_factura_impuestos`, `factura_documentos`, `pagos` y `aplicaciones_pago`.
- Hay modelos Sequelize de facturas/conceptos/impuestos/documentos, pero **no hay migraciones de facturas, documentos o pagos ni tablas correspondientes en BD viva**; modelos de factura son huérfanos (sin asociaciones, rutas, servicios, vistas o permisos).
- Triggers canónicos no los instala migración actual; política de la cadena: replicación app-side, sin `CREATE TRIGGER`.

## Alcance A (elegido)

Crear las tres tablas transaccionales necesarias para facturar:

| Tabla                         | Reglas relevantes del schema                                                                                                                                                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `facturas_proveedor`          | FK empresa/proveedor/orden/condición/moneda/usuarios; único `(empresa_id, proveedor_id, serie, folio)` y `uuid_cfdi`; estado `borrador/pendiente_revision/aprobada/rechazada/cancelada`; `fecha_vencimiento >= fecha_emision`; totales `total=subtotal+impuestos-retenciones`; sin `deleted_at` (no delete físico) |
| `conceptos_factura`           | FK a factura y `concepto_orden_id`; cantidad `>0`; precio; traslado/retenciones/totales derivados; check `total=ROUND(cantidad×precio+impuestos-retenciones,4)`                                                                                                                                                    |
| `conceptos_factura_impuestos` | FK a concepto factura y opcional `concepto_orden_impuesto_id`; impuesto actual del CFDI; unique por fuente y por código/tipo/factor; CHECK tasa/cuota/exento                                                                                                                                                       |

**No crear `factura_documentos` en A:** `documentos` no existe en migraciones/BD viva; upload middleware importa `multer` no declarado y no tiene consumidores actuales. `uuid_cfdi` sí se captura como metadata. **Pagos y aplicaciones** quedan para módulo posterior. No hacer timbrado ni validación SAT externa.

## Flujo y paridad app-side

### Crear/editar/enviar

- Crear factura en `borrador` para OC `enviada` o `completada`, no cerrada; empresa, proveedor y moneda deben coincidir con solicitud/OC. `condicion_pago_id` se captura como dato fiscal; trigger no exige igualdad con OC.
- `serie` y `folio` son **los datos fiscales reales del proveedor** (schema unique `(empresa, proveedor, serie, folio)`); no generar folio interno FAC porque schema no tiene columna para ello. `uuid_cfdi` nullable y unique.
- Líneas solo citan `conceptos_orden_compra` vivos de la OC. El borrador puede capturar diferencias respecto a precio/impuestos de OC; **se usan importes reales de factura/CFDI** (decisión aprobada). La cantidad se valida al aprobar contra aceptado recibido menos facturas previamente aprobadas.
- Servidor ignora subtotales/importes enviados por cliente; calcula `base=ROUND(cantidad×precio_unitario,4)`, importe por tasa `ROUND(base×tasa/100,4)`, cuota `ROUND(base×tasa,4)`, exento0; separa traslado→`impuestos` y retención→`retenciones`; total línea y factura según CHECKs.
- Enviar: `borrador→pendiente_revision`, exige ≥1 línea y `total>0`; datos fiscales/orden y conceptos dejan de editarse, paridad del trigger.

### Revisar/rechazar/cancelar

```
borrador ──enviar──► pendiente_revision ──aprobar──► aprobada
   │                         ├─rechazar (motivo)──► rechazada ──editar/re-enviar──► borrador
   └─cancelar (motivo)       └─cancelar (motivo)
rechazada ──cancelar (motivo)
aprobada/cancelada: inmutables; nunca DELETE físico
```

- Permisos: `facturas:gestionar` para CRUD borrador, enviar, cancelar, cerrar facturación; `facturas:aprobar` para aprobar/rechazar. Lectura/lista/detalle/vista requieren cualquiera de los dos. Admin pasa de19→**21**.
- Reviewer requiere usuario activo, empresa asignada y `facturas:aprobar`; rechazo/cancelación requieren motivo; `revisado_por`/`fecha_revision` solo se escriben durante transición. No hay asignación individual de reviewer en schema.
- Al aprobar, orden debe seguir `enviada` o `completada`, sin cierre de facturación. Cantidad facturada acumulada de facturas **aprobadas** (incluida actual) por `concepto_orden_id` no puede exceder `SUM(cantidad_recibida)` de recepciones vivas no rechazadas; si falla →400 y toda transición revierte.
- Efectos atómicos de `pendiente_revision→aprobada` en misma transacción: historial `factura_proveedor`; por presupuesto destino (distribución del concepto solicitud; mensual→anual fallback), `comprometido_a_real` de `(ROUND(cantidad×precio,4)+impuestos)×tipo_cambio_mxn×porcentaje/100`, redondeado a2; retenciones no forman parte del gasto real. `registrarMovimiento` rechaza si exceso sobre compromiso no cabe en disponible; rollback total.

### Cerrar facturación de OC

- Ruta de facturas para `cerrarFacturacionOrden(ordenId,userId)`: OC debe estar `completada`, sin facturas `borrador` ni `pendiente_revision`, sin cierre previo; lock de orden primero, validar empresa, registrar `facturacion_cerrada_en` + `facturacion_cerrada_por` (inmutable).
- En la misma transacción liberar compromiso residual por presupuesto: `SUM(comprometido − liberacion_compromiso − comprometido_a_real) > 0` → movimiento `liberacion_compromiso` con `orden_compra_id` y responsable del cierre. Una vez cerrado, no se crean/editan facturas de esa OC.
- Orden global de locks: orden→factura→conceptos→presupuestos, igual en create/update/approve/close; serializa contra recepciones/completar y evita cierre concurrente con factura nueva.

## Approaches considerados

|                                | Alcance                                                                  | Trade-off                                                                            |
| ------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| **A) Core facturas (elegido)** | 3 tablas + estados/revisión + presupuesto real + cierre OC + UI          | Cierra ciclo financiero; sin almacenamiento documental ni pagos                      |
| B) A + XML/PDF                 | Incluye `documentos`, `factura_documentos`, upload/validación de archivo | `documentos` no migrada y multer no declarado; requiere subsistema de almacenamiento |
| C) A + pagos                   | Incluye `pagos`, `aplicaciones_pago`, procesamiento/cancelación          | Une dos flujos contables; pagos son siguiente módulo independiente                   |

## Decisiones aprobadas / llamadas del builder

| Decisión                | Elección                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alcance                 | **A core facturas**, sin pagos ni archivos; `uuid_cfdi` como metadata                                                                                                                   |
| Variación OC vs factura | **Importe real CFDI** (aprobado): precio/impuestos pueden diferir de OC; cantidad no supera aceptado recibido; presupuesto limita exceso                                                |
| Impuestos               | Factura captura impuestos reales; puede referenciar impuesto de OC o usar código actual (`concepto_orden_impuesto_id` nullable); servidor calcula base/importes                         |
| Reseña                  | `facturas:aprobar`; no hay tabla de asignación reviewer en schema, cualquier usuario con permiso y empresa asignada puede revisar                                                       |
| Cierre OC               | Solo `completada`, sin borradores/pendientes; transacción libera compromiso restante                                                                                                    |
| Triggers                | App-side únicamente; no crear triggers en migración                                                                                                                                     |
| Migración               | `20261214000000-create-facturas.cjs`; down fail-closed; crear3 tablas; no alterar/crear documentos o pagos                                                                              |
| Vista                   | `/app/facturas`, sección Compras (6ta entrada, `fa-file-text-o` si existe en FA4.7; verificar); standalone selector de OC abierta y acción desde detalle OC; botones por permiso/estado |
| Seed/cache              | Permisos `facturas:gestionar` + `facturas:aprobar` → admin21; SW v24→v25, VERSION1.0.23→1.0.24; globs `public/js/facturas.js`                                                           |

## Non-goals

- Pagos/aplicaciones/conciliación; carga/almacenamiento XML/PDF, `factura_documentos`, documento base; timbrado/validación SAT externa; notas de crédito de factura aprobada; reportes/PDF/notificaciones; multi-aprobación.

## Constraints

- TDD RED→GREEN; pruebas HTTP DB `RUN_DB_TESTS=1`; `npm run lint`, `npm run format:check`, `npm run verify`, full suite y `npm run build:prod`.
- Scope por empresa de solicitud de OC; auth con `authenticate`, `loadActiveUser`; Zod calendario válido, decimal bounds; no confiar en totales cliente.
- Migration no instala triggers; down fail-closed; no ejecutar SQL canónico entero.
- Vistas deben permitir roles solo-gestión y solo-aprobación sin llamar endpoints prohibidos (apiFetch redirige403); gatear acciones en EJS y JS.

## Criterios de aceptación

1. Migration crea exactamente las3 tablas de alcance, CHECKs/FKs/uniques; `factura_documentos`/`pagos` ausentes; up idempotente; down fail-closed; modelos/asociaciones alineados.
2. Seed idempotente; admin21; roles facturas-gestionar y facturas-aprobar.
3. Create solo OC enviada/completada no cerrada y matching empresa/proveedor/moneda; folio collision concurrente retry en tx nueva; unique folio/UUID→409.
4. Fechas inválidas/cantidades fuera de DECIMAL/duplicados/concepto ajeno→400; totales derivados y CHECKs exactos; variación precio/tasa permitida (importes reales).
5. Enviar requiere conceptos y total>0; transiciones exactas; rechazo/cancelación con motivo; approved/cancelled inmutables; UI/API read permission por cualquiera, mutaciones segregadas.
6. Aprobar limita cantidades a recibidas aceptadas acumuladas; movimientos `comprometido_a_real` y contadores correctos; exceso sin disponible→400 rollback completo; concurrencia serializada.
7. Cierre solo OC completada sin facturas abiertas; libera compromiso residual una sola vez; bloquea crear/editar más facturas.
8. Factura-only reviewer puede navegar y revisar sin `facturas:gestionar`; no redirección404/403 en UI; gestión-only puede capturar sin permiso aprobar.
9. Menú Compras×6, viewRoute aumenta1, SW v25/1.0.24, landing, smoke browser; full tests/lint/format/build verdes.

## Qué queda al builder

- Diseño exacto del grill invoice-vs-order y resumen de variación de precio/impuestos.
- Labels/badges y disposición del cierre de facturación en detalle OC/facturas.
- Si la vista standalone muestra facturas de órdenes enviadas además de completadas (la API permite ambas según schema).

## Remediación 2026-12-14 (BAC: bugs críticos + facturas E2E)

Auditoría posterior detectó que la implementación previa no carga ni ejecuta el flujo (imports inexistentes, API Sequelize mal usada, DB desalineada, rutas sin montar, UI sin shell). Este spec sigue vigente; se fijan las decisiones de reconciliación:

| Tema | Decisión |
| --- | --- |
| Modelos canónicos | Únicos modelos en `src/models/facturas_proveedor.js`, `src/models/conceptos_factura.js`, `src/models/conceptos_factura_impuestos.js` (UUID, alineados a BD). Eliminar duplicados `src/modules/compras/models/*` y modelos legacy divergentes. Registrar asociaciones en `src/config/modelAssociations.js`. |
| Migración correctiva | Nueva `20261214000003-reconcile-facturas-schema.cjs` (idempotente, sin triggers, down fail-closed) además de `000000`. Excepción fresh-install: `000000-create-facturas.cjs` declara `conceptos_factura.concepto_orden_id` UUID con FK a `ordenes_compra.id` INT (falla en BD limpia) y `000002` intenta FK a `conceptos_orden_compra` sobre columna UUID; se corrigen ambos de forma idempotente/guardada (000000 crea la columna `INT` y FK directa a `conceptos_orden_compra`; 000002 retorna si la FK ya es correcta). BD viva ya tiene esas migraciones registradas, no se re-ejecutan ni se alteran datos. |
| Columnas factura | Agregar `moneda CHAR(3)`, `tipo_cambio_mxn DECIMAL(18,8)`, `motivo_rechazo TEXT`, `motivo_cancelacion TEXT`, `revisado_por INT`, `fecha_revision DATETIME`; snapshot de moneda/tipo de cambio se copia de la OC al crear. `orden_compra_id` obligatorio a nivel app y con FK `ON DELETE RESTRICT`. |
| Tipos impuestos | `conceptos_factura.concepto_orden_impuesto_id` y `conceptos_factura_impuestos.concepto_orden_impuesto_id` pasan a `INT NULL` con FK a `conceptos_orden_impuestos.id`; `conceptos_factura.concepto_orden_id` queda `INT NULL` con FK a `conceptos_orden_compra.id`. `conceptos_factura_impuestos.naturaleza ENUM('traslado','retencion')` replica `conceptos_orden_impuestos.tipo_impuesto`; el unique de impuesto por línea pasa a `(concepto_factura_id, tipo_impuesto, naturaleza)` para permitir traslado y retención del mismo código. `impuesto_id` queda nullable sin uso en alcance A. |
| Historial UUID | `historial_estados.entidad_id` pasa a nullable y se agrega `entidad_uuid CHAR(36) NULL`; transiciones de factura escriben `entidad='factura_proveedor'`, `entidad_uuid=factura.id`, `entidad_id=NULL`. |
| Movimientos de factura | `registrarMovimiento` no cambia firma ni esquema. Movimientos `comprometido_a_real` y `liberacion_compromiso` usan `entidad='orden'`, `entidad_id=orden.id`, `orden_compra_id=orden.id`; comentario incluye `Factura {serie}-{folio} ({uuid})`. Así el residual de cierre se calcula por movimientos de la orden, nunca sumando facturas. |
| Residual de cierre | Por presupuesto: `SUM(comprometido − comprometido_a_real − liberacion_compromiso)` con `entidad='orden' AND entidad_id=orden.id`; solo positivo se libera con `liberacion_compromiso`. Cierre previo bloquea crear/editar facturas de la OC. |
| Sin OC | Alcance A exige `orden_compra_id` en toda factura; no hay facturas standalone. Datos demo sin OC se corrigen/eliminan. |
| Folio duplicado | `serie/folio` es dato fiscal del proveedor: colisión unique → `409` (`toConflict`), sin reintento ni generación de folio. Reemplaza la mención de retry de línea 97. |
| Máquina de estados | Crear → `borrador`. Editar permitido en `borrador` y `rechazada` (editar rechazada la regresa a `borrador` y limpia motivo/revisión). `enviar`, `aprobar`, `rechazar`, `cancelar` exclusivamente por endpoints de acción; nunca aceptar `estado` del cliente. `aprobar/rechazar` escriben `revisado_por`/`fecha_revision`; `cancelar` permitido en `borrador/pendiente_revision/rechazada`; `aprobada/cancelada` inmutables. |
| Cálculo de importes | Servidor calcula todo desde `conceptos[]`: `base=ROUND(cantidad×precio,4)`; impuestos desde `impuestosDetalle[]` provistos o copiados de `conceptos_orden_impuestos` escalados por cantidad, con `importe=ROUND(base×tasa/100,4)` salvo exento 0; línea `impuestos` (= traslado) y `retencion` = sumas de hijos por `naturaleza`; `importe=ROUND(base+impuestos−retencion,4)` (respeta CHECK `chk_conceptos_factura_total_linea`); factura `subtotal=Σ base`, `impuestos=Σ traslado`, `retenciones=Σ retencion`, `total=ROUND(subtotal+impuestos−retenciones,4)`. Se ignoran totales del cliente. |
| Presupuesto por línea | Al aprobar, para cada línea se replica la ruta de `compromisoPresupuestal` de `ordenes.service.js`: `concepto_orden → concepto_cotizacion → concepto_solicitud → distribuciones_centro_costo` y `findPresupuestoDestino` (mensual→anual); monto `(base+impuestos)×tipo_cambio_mxn×porcentaje/100` redondeado 2; se agrupa por presupuesto y se registra `comprometido_a_real` (400 con rollback si excede). Retenciones no forman parte del gasto real. |
| Endpoints | `GET /api/facturas`, `GET /api/facturas/opciones-ordenes`, `GET /api/facturas/:id`, `POST /api/facturas`, `PATCH /api/facturas/:id`, `POST /api/facturas/:id/enviar`, `POST /api/facturas/:id/aprobar`, `POST /api/facturas/:id/rechazar`, `POST /api/facturas/:id/cancelar`, `POST /api/facturas/ordenes/:ordenId/cerrar-facturacion`. |
| Dead code P1 | Eliminar `src/modules/compras/routes/movimientos.routes.js` (no montado, imports/firma rotos) y corregir `GET /api/presupuestos/:id/movimientos` para listar movimientos del presupuesto con scope de empresa. `upload.js` queda fuera de alcance BAC. |

### Criterios adicionales de aceptación (BAC)

10. Módulos de facturas cargan sin imports rotos; `setupAssociations()` registra factura, conceptos, impuestos, proveedor, orden y revisador.
11. Migración correctiva deja BD viva y BD limpia con tipos/FKs/uniques equivalentes, sin triggers; up idempotente; down fail-closed.
12. Flujo HTTP E2E (`RUN_DB_TESTS=1`): crear borrador con líneas reales → editar → enviar → aprobar con movimiento real y validación de cantidades → cerrar OC liberando residual exacto; rechazo/cancelación con motivo; duplicados y transiciones inválidas → 409/400; permisos gestionar/aprobar segregados.
13. UI `/app/facturas` con shell completo, crear/editar/enviar/aprobar/rechazar/cancelar/cerrar, gateo por `facturas:gestionar`/`facturas:aprobar`, sin llamadas a endpoints prohibidos; navegación en sidebar/landing y botón de cierre en OC.
