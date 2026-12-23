# Plan quirúrgico — resolver los 64 hallazgos de la re-auditoría (2026-12-23)

> **Estado (2026-12-23): COMPLETADO.** Fases 1–7 aplicadas; suite completa
> 265/265, lint y build verdes, SW v204. Migración nueva al desplegar:
> `20261218220000-add-correo-enviado-at-ordenes.cjs`.

Base: re-auditoría 6 frentes (64 nuevos: 0 críticos, 11 altos, 23 medios, 30 bajos).
Suite al partir: 265/265 verde (los hallazgos viven en huecos de cobertura).

## Decisiones tomadas (llamadas del plan, reversibles)

1. **Traspaso inter-empresa:** se permite solo si el usuario está asignado a
   **ambas** empresas (origen y destino). Aplica en traspaso directo, lote y
   solicitudes de inventario (despachar/recibir exigen asignación destino;
   el usuario destino ve la solicitud en su listado). Sin asignación destino → 403.
2. **Cancelar solicitud `en_transito`:** revierte el surtido a origen con
   movimientos de reverso en la misma tx (cada detalle con cantidad surtida),
   en vez de perder el stock.
3. **Correo a proveedor idempotente:** nueva columna `correo_enviado_at` en
   órdenes (migración). `alreadySent` solo si el flag está puesto (post-SMTP);
   segundo clic concurrente durante la ventana SMTP → 409 claro, sin éxito falso.
4. **Reserva sin precio:** todo centro con distribución exige presupuesto
   configurado aunque el monto a reservar sea 0 por precio nulo (con-cotización).

## Fase 1 — bugs de cambios recientes

- `pagos.controller.js:59` — `success()` recibe mensaje como status HTTP:
  usar `updated()`. El correo ya salió y la UI veía 500 (reintentos duplican).
- `pagos.service.js:442` — `doc.ruta` → `doc.ruta_relativa`; loguear adjunto omitido;
  tope adjuntos (count ≤10, bytes ≤25MB con `tamano_bytes`).
- `pagos.service.js:425` — `fecha_pago` formateada por componentes (no `String(Date)`).
- `auth.controller.js:18` — rotación CSRF al login usa `emitirTokenCsrf()` firmado.
- `metodosPago.service.js:50` — `distinct: true` en `findAndCountAll` con include puente.

## Fase 2 — endurecer XML (parser, guards y front)

- `documentosArchivo.js:125` — XML inparseable: rechazar (sin fallback regex silencioso).
- `documentosArchivo.js:72` — `buscarNodoLocal` desenvuelve arrays (`[0]`) o rechaza duplicados.
- `factura-documentos.service.js:52` — campo XML ausente con contraparte en factura = error
  (total/subtotal/fecha/RFC/régimen/FormaPago/MetodoPago según aplique).
- `:118` — catálogo SAT con `Object.hasOwn` + `^\d{2}$` (fuera `toString` por prototipo).
- `:166` — fecha del XML debe coincidir con `fecha_emision` (día) si ambos existen.
- `:58` — tolerancia de montos comparada en centavos enteros (no float >0.02).
- `documentosArchivo.js:104` — números estrictos (regex decimal), inválido no-vacío = error.
- `:119` — fallback de régimen receptor con `||` tras trim (no `??` con string vacío).
- `:24` — `detectarDocumento` tolera BOM/comentarios/DOCTYPE previos y UTF-16 por BOM.
- `:158` — fill-on-empty valida largo ≤20 y fecha real antes de asignar.
- `facturas.js:751` — drop/dragover respeta `input.disabled` en alta sin orden.
- `facturas.js:644` — al cambiar/limpiar orden se limpian archivos y precarga previa.
- `facturas.js:702` — aviso ValorUnitario ignora ausentes (no compara `Number(null)=0`).
- `facturas.js:496` — opción sintética de detalle incluye `metodo_claves_sat` (aviso en edición).
- `facturas.js:744` — precarga secuencial desde un solo XML (sin mezcla entre archivos).

## Fase 3 — dinero y concurrencia

- `ordenes.service.js:341` — prorrateo legacy con `mulDivRound` exacto.
- `ordenes.service.js:1218` — compromiso redondeado con `decimalExacto` escala 2.
- `facturas.service.js:893` — destino de costo real reusa pool FIFO exactas+anuales
  (hoy solo anuales si no hay exactas).
- `solicitudes.service.js:1033` — `setDistribuciones` revalida empresa asignada tras lock.
- `pagos.service.js:380` — montos no representables a la escala de la moneda se
  rechazan antes de crear/actualizar/aplicar/procesar (fuera procesar montos 0).
- `pagos.service.js:330` — una sola escala para comparaciones de factura
  (`decimales_moneda` de la factura) en aplicar/disponibles.
- `pagos.service.js:394` — enviar comprobante: lock + recheck de estado en tx
  antes de SMTP (sin enviar de un pago cancelado concurrente).
- `pagos.service.js:528` — `listFacturasDisponibles` con agregación SQL y LIMIT en BD.
- `pagos.service.js:182` — `empresaAccess` recibe `transaction` (sin 2.ª conexión).
- `cotizaciones.service.js:489` — updates lockean solicitud primero (orden global).
- `solicitudes-inventario.service.js:439` — despachar/recibir ordenan líneas por
  `producto_id` antes de lockear existencias.
- `ordenes.service.js:909` — validación de conceptos de orden directa **antes** de tx1
  o dentro del bloque compensado (fuera interna stale con impuestos viejos).
- `ordenes.service.js:960` — compensación de directa escribe historial de reversión.

## Fase 4 — inventario: tenant, reverso y guards

- `inventario.service.js:376` — traspaso directo y lote exigen
  `assertEmpresaAsignada(destino)`.
- `solicitudes-inventario.service.js:207` — despachar/recibir exigen asignación a
  empresa destino; listado incluye solicitudes donde el usuario es destino.
- `:649` — cancelar `en_transito` revierte surtido a origen (movimientos inversos, misma tx).
- `:510` — ajuste `completada` solo si se procesaron **todos** los detalles; si no, parcial.
- `:560` — recibir exige línea explícita por surtido > 0 o mantiene `en_transito`.
- `:577` — recibir valida solo destino activo (tolera origen/producto desactivados post-despacho).
- `inventario.js:284` — submit de ajustes/salidas individuales con guarda in-flight.

## Fase 5 — órdenes: correo persistido

- Migración `correo_enviado_at` en `ordenes_compra`.
- `enviarOrdenProveedor`: marca `enviada` en tx corta; tras SMTP exitoso setea
  `correo_enviado_at` + historial; `alreadySent` solo con flag; ventana SMTP → 409.
- `ordenes.service.js:1239` — comentario alineado (sin contradicción).

## Fase 6 — UX y datos

- Columnas **Empresa** en tablas de Almacenes y Centros de costo (con “Todas” son indistinguibles).
- `centrosOpciones` incluye `empresa_id`.
- `/api/empresas/opciones` acepta también `ordenes:aprobar` y `facturas:aprobar`
  (filtros de Órdenes/Facturas para rol solo-aprobador, sin 403 ni toast).
- `pagos.js:357` — cambiar empresa en el diálogo no deja la lista desincronizada
  (recargar al cerrar/cancelar o mantener filtro local hasta guardar).
- `pagos.js:221` — `fillFacturasAlta` con seq-guard ante cambios rápidos.
- `presupuestos.js` / `solicitudes.js` — resto de fugas de estado al cancelar confirms (menor).

## Fase 7 — bajos mecánicos

- Schemas con topes alineados a columnas DECIMAL (tasa_cuota, cantidad/precio en
  cotización y orden, folio/serie largos al rellenar desde XML).
- `solicitudes.service.js:960` — al pasar directa→con-cotización sin conceptos se borran
  impuestos traslado previos (la reserva no los suma en con-cotización).
- `solicitud.schema.js:165` — fechas validadas contra par efectivo persistido en PATCH.
- Ramas muertas `data.empresa_id` en update de almacenes/centros: eliminar.
- `catalog.schema.js:77` — `claves_sat` con regex `^\d{2}$` en schema.
- `fileValidation.js` — borrar middleware muerto (import inexistente).
- `logger.js:25` — shutdown: flush/close + exit en señales.
- `webpack.config.mjs:39` — `DefinePlugin` para `NODE_ENV` o fail-fast al arrancar el bundle.
- `service-worker.js` — `VERSION` alineada a `CACHE_NAME` (hoy 1.1.97 vs v197: ok al bumpear parejo).
- `auth.controller.js` CSRF rotation (va en Fase 1).
- `solicitudes.js:345` — cancelar confirm de empresa restaura selección previa.
- `ordenes.js:309` / `cotizaciones.js:433` — fecha local de negocio, no UTC.
- `facturas.js:867` — degradar sin toast si `/api/empresas/opciones` da 403 (tras fix de permisos, defensa extra).

## Verificación por fase

lint + suites afectadas por fase; al cierre: suite completa + build + SW bump.
