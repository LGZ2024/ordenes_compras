const ADMIN_ID = 325
const EMPRESA_ID = 29
const CENTRO_ID = 33
const PROVEEDOR_ID = 353
const ALMACEN_ID = 23

const PRODUCTO_TECLADO_ID = 847
const PRODUCTO_RATON_ID = 1024
const SERVICIO_CAMARAS_ID = 185

const SOLICITUD_FOLIO = 'SOL-TEST-001'
const COTIZACION_NUMERO = 'COT-TEST-001'
const ORDEN_FOLIO = 'OC-TEST-001'
const RECEPCION_FOLIO = 'REC-TEST-001'
const FACTURA_ID = 'fact-TEST-001'
const FACTURA_BORRADOR_ID = 'fact-TEST-002'

// Fixed UUIDs (v4 format) – stable across runs
const UUID_CFDI_001 = 'd2b1f3a9-5e6c-4a8d-b2f1-7c3e9a0d5f2b'

export async function up({ context: queryInterface }) {
  const seq = queryInterface.sequelize
  const q = async (sql, replacements) => {
    const [result] = await seq.query(sql, { replacements })
    return result
  }
  const one = async (sql, replacements) => {
    const [rows] = await seq.query(sql, { replacements })
    return rows[0]
  }

  // ---------- Limpieza de datos huérfanos de pruebas anteriores ----------
  await q(`
    DELETE cfi FROM conceptos_factura_impuestos cfi
    JOIN conceptos_factura cf ON cf.id = cfi.concepto_factura_id
    WHERE cf.factura_id IN ('fact-001','fact-002','fact-B-001','fact-TEST-001')
  `)
  await q(`
    DELETE FROM conceptos_factura
    WHERE factura_id IN ('fact-001','fact-002','fact-B-001','fact-TEST-001')
  `)
  await q(`
    DELETE FROM facturas_proveedor
    WHERE id IN ('fact-001','fact-002','fact-B-001')
  `)
  await q(`
    DELETE FROM historial_estados
    WHERE (entidad = 'cotizacion' AND entidad_id = 737)
       OR (entidad = 'orden_aprobacion' AND entidad_id IN (39, 40))
  `)
  await q('DELETE FROM cotizaciones WHERE id = 415')
  await q('DELETE FROM solicitudes_compra WHERE id = 963')
  await q(`
    DELETE ue FROM usuario_empresas ue
    LEFT JOIN usuarios u ON u.id = ue.usuario_id
    WHERE u.id IS NULL
  `)

  // ---------- RBAC: módulo y permisos de facturas ----------
  await q(`
    INSERT INTO modulos (nombre, descripcion, activo)
    VALUES ('facturas', 'Facturas de proveedor', 1)
    ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)
  `)
  const moduloFacturas = await one("SELECT id FROM modulos WHERE nombre = 'facturas'")

  for (const [nombre, descripcion] of [
    ['facturas:gestionar', 'Gestionar facturas de proveedor'],
    ['facturas:aprobar', 'Aprobar o rechazar facturas de proveedor']
  ]) {
    await q(
      `INSERT INTO permisos (nombre, descripcion) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
      [nombre, descripcion]
    )
    const permiso = await one('SELECT id FROM permisos WHERE nombre = ?', [nombre])
    await q(
      `INSERT IGNORE INTO permiso_acciones (permiso_id, modulo_id, accion_id)
       VALUES (?, ?, 5)`,
      [permiso.id, moduloFacturas.id]
    )
    await q(`INSERT IGNORE INTO rol_permisos (rol_id, permiso_id) VALUES (1, ?)`, [permiso.id])
  }

  // Limpieza de rol_permisos con rol inexistente (basura de seeds previos)
  await q(`
    DELETE rp FROM rol_permisos rp
    LEFT JOIN roles r ON r.id = rp.rol_id
    WHERE r.id IS NULL
  `)

  // ---------- Almacenes faltantes ----------
  for (const empresaId of [1745, 1746]) {
    await q(
      `INSERT IGNORE INTO almacenes (empresa_id, codigo, nombre, activo)
       VALUES (?, 'ALM-DEMO', 'Almacén Demo', 1)`,
      [empresaId]
    )
  }

  // ---------- Catálogo de proveedor ----------
  await q(
    `INSERT IGNORE INTO proveedor_productos
       (proveedor_id, producto_id, codigo_producto_proveedor, precio_unitario, moneda, dias_entrega, cantidad_minima, activo)
     VALUES (?, ?, 'PRV-TEC-01', 145.0000, 'MXN', 3, 1.00, 1)`,
    [PROVEEDOR_ID, PRODUCTO_TECLADO_ID]
  )
  await q(
    `INSERT IGNORE INTO proveedor_productos
       (proveedor_id, producto_id, codigo_producto_proveedor, precio_unitario, moneda, dias_entrega, cantidad_minima, activo)
     VALUES (?, ?, 'PRV-RAT-01', 48.0000, 'MXN', 3, 1.00, 1)`,
    [PROVEEDOR_ID, PRODUCTO_RATON_ID]
  )
  await q(
    `INSERT IGNORE INTO proveedor_servicios
       (proveedor_id, servicio_id, codigo_servicio_proveedor, precio_unitario, moneda, dias_entrega, activo)
     VALUES (?, ?, 'PRV-CAM-01', 240.0000, 'MXN', 5, 1)`,
    [PROVEEDOR_ID, SERVICIO_CAMARAS_ID]
  )

  // ---------- Presupuestos ----------
  await q(
    `INSERT INTO presupuestos_centro_costo
       (empresa_id, centro_costo_id, anio, mes, monto_asignado, monto_reservado, monto_comprometido, monto_real, activo)
     VALUES (?, ?, 2026, 0, 50000.00, 0.00, 0.00, 0.00, 1)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [EMPRESA_ID, CENTRO_ID]
  )
  await q(
    `INSERT INTO presupuestos_centro_costo
       (empresa_id, centro_costo_id, anio, mes, monto_asignado, monto_reservado, monto_comprometido, monto_real, activo)
     VALUES (?, ?, 2026, 12, 10000.00, 0.00, 0.00, 0.00, 1)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [EMPRESA_ID, CENTRO_ID]
  )
  const presupuestoMes = await one(
    'SELECT id FROM presupuestos_centro_costo WHERE empresa_id = ? AND centro_costo_id = ? AND anio = 2026 AND mes = 12',
    [EMPRESA_ID, CENTRO_ID]
  )

  // ---------- Solicitud ----------
  await q(
    `INSERT INTO solicitudes_compra
       (folio, fecha_solicitud, solicitante_id, empresa_id, centro_costo_id, tipo, descripcion,
        justificacion, fecha_requerida, estado, autorizado_por, fecha_autorizacion, created_by)
     VALUES (?, '2026-12-01', ?, ?, ?, 'material',
        'Compra de equipo de cómputo para oficina', 'Equipos obsoletos requieren reemplazo',
        '2026-12-20', 'completada', ?, NOW(), ?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [SOLICITUD_FOLIO, ADMIN_ID, EMPRESA_ID, CENTRO_ID, ADMIN_ID, ADMIN_ID]
  )
  const solicitud = await one('SELECT id FROM solicitudes_compra WHERE folio = ?', [
    SOLICITUD_FOLIO
  ])

  await q(
    `INSERT IGNORE INTO solicitud_aprobaciones
       (solicitud_id, nivel, aprobador_id, estado, fecha_decision, comentario)
     VALUES (?, 1, ?, 'aprobada', NOW(), 'Aprobada para pruebas')`,
    [solicitud.id, ADMIN_ID]
  )

  const concepto1 = await one(
    `SELECT id FROM conceptos_solicitud WHERE solicitud_id = ? AND descripcion = 'Teclados para oficina' LIMIT 1`,
    [solicitud.id]
  )
  let conceptoSolTecladoId = concepto1?.id
  if (!conceptoSolTecladoId) {
    await q(
      `INSERT INTO conceptos_solicitud
         (solicitud_id, descripcion, cantidad, unidad_medida_id, precio_estimado,
          tipo_concepto, producto_id, created_by)
       VALUES (?, 'Teclados para oficina', 10.00, 1, 150.00, 'producto', ?, ?)`,
      [solicitud.id, PRODUCTO_TECLADO_ID, ADMIN_ID]
    )
    const row = await one(
      `SELECT id FROM conceptos_solicitud WHERE solicitud_id = ? AND descripcion = 'Teclados para oficina' LIMIT 1`,
      [solicitud.id]
    )
    conceptoSolTecladoId = row.id
  }

  const concepto2 = await one(
    `SELECT id FROM conceptos_solicitud WHERE solicitud_id = ? AND descripcion = 'Ratones para oficina' LIMIT 1`,
    [solicitud.id]
  )
  let conceptoSolRatonId = concepto2?.id
  if (!conceptoSolRatonId) {
    await q(
      `INSERT INTO conceptos_solicitud
         (solicitud_id, descripcion, cantidad, unidad_medida_id, precio_estimado,
          tipo_concepto, producto_id, created_by)
       VALUES (?, 'Ratones para oficina', 5.00, 1, 50.00, 'producto', ?, ?)`,
      [solicitud.id, PRODUCTO_RATON_ID, ADMIN_ID]
    )
    const row = await one(
      `SELECT id FROM conceptos_solicitud WHERE solicitud_id = ? AND descripcion = 'Ratones para oficina' LIMIT 1`,
      [solicitud.id]
    )
    conceptoSolRatonId = row.id
  }

  for (const conceptoSolId of [conceptoSolTecladoId, conceptoSolRatonId]) {
    await q(
      `INSERT IGNORE INTO distribuciones_centro_costo
         (concepto_solicitud_id, centro_costo_id, porcentaje, created_by)
       VALUES (?, ?, 100.00, ?)`,
      [conceptoSolId, CENTRO_ID, ADMIN_ID]
    )
  }

  // ---------- Cotización ----------
  let cotizacion = await one(
    'SELECT id FROM cotizaciones WHERE solicitud_id = ? AND proveedor_id = ? AND numero_version = 1 LIMIT 1',
    [solicitud.id, PROVEEDOR_ID]
  )
  if (!cotizacion) {
    await q(
      `INSERT INTO cotizaciones
         (solicitud_id, proveedor_id, numero_version, numero_cotizacion, fecha_cotizacion,
          fecha_vigencia, dias_entrega, condicion_pago_id, moneda, tipo_cambio_mxn,
          subtotal, impuestos, retenciones, total, estado, created_by)
       VALUES (?, ?, 1, ?, '2026-12-02', '2026-12-16', 3, 2, 'MXN', 1,
          1750.0000, 280.0000, 0.0000, 2030.0000, 'seleccionada', ?)`,
      [solicitud.id, PROVEEDOR_ID, COTIZACION_NUMERO, ADMIN_ID]
    )
    cotizacion = await one(
      'SELECT id FROM cotizaciones WHERE solicitud_id = ? AND proveedor_id = ? AND numero_version = 1 LIMIT 1',
      [solicitud.id, PROVEEDOR_ID]
    )
  }

  const conceptoCotTeclado = await one(
    'SELECT id FROM conceptos_cotizacion WHERE cotizacion_id = ? AND concepto_solicitud_id = ? LIMIT 1',
    [cotizacion.id, conceptoSolTecladoId]
  )
  let conceptoCotTecladoId = conceptoCotTeclado?.id
  if (!conceptoCotTecladoId) {
    await q(
      `INSERT INTO conceptos_cotizacion
         (cotizacion_id, concepto_solicitud_id, descripcion, unidad_medida_id, cantidad,
          precio_unitario, impuestos, retenciones, total, tipo_concepto, producto_id, created_by)
       VALUES (?, ?, 'Teclados para oficina', 1, 10.00, 150.0000, 240.0000, 0.0000, 1740.0000,
          'producto', ?, ?)`,
      [cotizacion.id, conceptoSolTecladoId, PRODUCTO_TECLADO_ID, ADMIN_ID]
    )
    const row = await one(
      'SELECT id FROM conceptos_cotizacion WHERE cotizacion_id = ? AND concepto_solicitud_id = ? LIMIT 1',
      [cotizacion.id, conceptoSolTecladoId]
    )
    conceptoCotTecladoId = row.id
  }

  const conceptoCotRaton = await one(
    'SELECT id FROM conceptos_cotizacion WHERE cotizacion_id = ? AND concepto_solicitud_id = ? LIMIT 1',
    [cotizacion.id, conceptoSolRatonId]
  )
  let conceptoCotRatonId = conceptoCotRaton?.id
  if (!conceptoCotRatonId) {
    await q(
      `INSERT INTO conceptos_cotizacion
         (cotizacion_id, concepto_solicitud_id, descripcion, unidad_medida_id, cantidad,
          precio_unitario, impuestos, retenciones, total, tipo_concepto, producto_id, created_by)
       VALUES (?, ?, 'Ratones para oficina', 1, 5.00, 50.0000, 40.0000, 0.0000, 290.0000,
          'producto', ?, ?)`,
      [cotizacion.id, conceptoSolRatonId, PRODUCTO_RATON_ID, ADMIN_ID]
    )
    const row = await one(
      'SELECT id FROM conceptos_cotizacion WHERE cotizacion_id = ? AND concepto_solicitud_id = ? LIMIT 1',
      [cotizacion.id, conceptoSolRatonId]
    )
    conceptoCotRatonId = row.id
  }

  await q(
    `INSERT INTO conceptos_cotizacion_impuestos
       (concepto_cotizacion_id, codigo_impuesto, tipo_impuesto, tipo_factor, tasa_cuota, base, importe)
     VALUES (?, '002', 'traslado', 'tasa', 16.00000000, 1500.0000, 240.0000)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [conceptoCotTecladoId]
  )
  const impuestoCotTeclado = await one(
    `SELECT id FROM conceptos_cotizacion_impuestos
     WHERE concepto_cotizacion_id = ? AND codigo_impuesto = '002' AND tipo_impuesto = 'traslado' AND tipo_factor = 'tasa'`,
    [conceptoCotTecladoId]
  )

  await q(
    `INSERT INTO conceptos_cotizacion_impuestos
       (concepto_cotizacion_id, codigo_impuesto, tipo_impuesto, tipo_factor, tasa_cuota, base, importe)
     VALUES (?, '002', 'traslado', 'tasa', 16.00000000, 250.0000, 40.0000)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [conceptoCotRatonId]
  )
  const impuestoCotRaton = await one(
    `SELECT id FROM conceptos_cotizacion_impuestos
     WHERE concepto_cotizacion_id = ? AND codigo_impuesto = '002' AND tipo_impuesto = 'traslado' AND tipo_factor = 'tasa'`,
    [conceptoCotRatonId]
  )

  // ---------- Orden de compra ----------
  await q(
    `INSERT INTO ordenes_compra
       (folio, solicitud_id, proveedor_id, cotizacion_id, fecha_orden, subtotal, impuestos,
        retenciones, total, moneda, tipo_cambio_mxn, condicion_pago_id, fecha_entrega,
        estado, elaborado_por, created_by)
     VALUES (?, ?, ?, ?, '2026-12-03', 1750.0000, 280.0000, 0.0000, 2030.0000, 'MXN', 1, 2,
        '2026-12-10', 'completada', ?, ?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [ORDEN_FOLIO, solicitud.id, PROVEEDOR_ID, cotizacion.id, ADMIN_ID, ADMIN_ID]
  )
  const orden = await one('SELECT id FROM ordenes_compra WHERE folio = ?', [ORDEN_FOLIO])

  await q(
    `INSERT IGNORE INTO orden_aprobaciones
       (orden_compra_id, nivel, aprobador_id, estado, fecha_decision, comentario)
     VALUES (?, 1, ?, 'aprobada', NOW(), 'Aprobada para pruebas')`,
    [orden.id, ADMIN_ID]
  )

  const conceptoOrdenTeclado = await one(
    'SELECT id FROM conceptos_orden_compra WHERE orden_compra_id = ? AND concepto_cotizacion_id = ? LIMIT 1',
    [orden.id, conceptoCotTecladoId]
  )
  let conceptoOrdenTecladoId = conceptoOrdenTeclado?.id
  if (!conceptoOrdenTecladoId) {
    await q(
      `INSERT INTO conceptos_orden_compra
         (orden_compra_id, cotizacion_id, concepto_cotizacion_id, descripcion, cantidad,
          unidad_medida_id, precio_unitario, impuestos, retenciones, total,
          tipo_concepto, producto_id, created_by)
       VALUES (?, ?, ?, 'Teclados para oficina', 10.00, 1, 150.0000, 240.0000, 0.0000, 1740.0000,
          'producto', ?, ?)`,
      [orden.id, cotizacion.id, conceptoCotTecladoId, PRODUCTO_TECLADO_ID, ADMIN_ID]
    )
    const row = await one(
      'SELECT id FROM conceptos_orden_compra WHERE orden_compra_id = ? AND concepto_cotizacion_id = ? LIMIT 1',
      [orden.id, conceptoCotTecladoId]
    )
    conceptoOrdenTecladoId = row.id
  }

  const conceptoOrdenRaton = await one(
    'SELECT id FROM conceptos_orden_compra WHERE orden_compra_id = ? AND concepto_cotizacion_id = ? LIMIT 1',
    [orden.id, conceptoCotRatonId]
  )
  let conceptoOrdenRatonId = conceptoOrdenRaton?.id
  if (!conceptoOrdenRatonId) {
    await q(
      `INSERT INTO conceptos_orden_compra
         (orden_compra_id, cotizacion_id, concepto_cotizacion_id, descripcion, cantidad,
          unidad_medida_id, precio_unitario, impuestos, retenciones, total,
          tipo_concepto, producto_id, created_by)
       VALUES (?, ?, ?, 'Ratones para oficina', 5.00, 1, 50.0000, 40.0000, 0.0000, 290.0000,
          'producto', ?, ?)`,
      [orden.id, cotizacion.id, conceptoCotRatonId, PRODUCTO_RATON_ID, ADMIN_ID]
    )
    const row = await one(
      'SELECT id FROM conceptos_orden_compra WHERE orden_compra_id = ? AND concepto_cotizacion_id = ? LIMIT 1',
      [orden.id, conceptoCotRatonId]
    )
    conceptoOrdenRatonId = row.id
  }

  await q(
    `INSERT INTO conceptos_orden_impuestos
       (concepto_orden_id, concepto_cotizacion_impuesto_id, codigo_impuesto, tipo_impuesto,
        tipo_factor, tasa_cuota, base, importe)
     VALUES (?, ?, '002', 'traslado', 'tasa', 16.00000000, 1500.0000, 240.0000)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [conceptoOrdenTecladoId, impuestoCotTeclado.id]
  )
  await q(
    `INSERT INTO conceptos_orden_impuestos
       (concepto_orden_id, concepto_cotizacion_impuesto_id, codigo_impuesto, tipo_impuesto,
        tipo_factor, tasa_cuota, base, importe)
     VALUES (?, ?, '002', 'traslado', 'tasa', 16.00000000, 250.0000, 40.0000)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [conceptoOrdenRatonId, impuestoCotRaton.id]
  )

  // ---------- Recepción ----------
  await q(
    `INSERT INTO recepciones
       (orden_compra_id, almacen_id, folio, fecha_recepcion, recibido_por, observaciones, estado)
     VALUES (?, ?, ?, '2026-12-10 10:00:00', ?, 'Recepción completa de prueba', 'completa')
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [orden.id, ALMACEN_ID, RECEPCION_FOLIO, ADMIN_ID]
  )
  const recepcion = await one('SELECT id FROM recepciones WHERE folio = ?', [RECEPCION_FOLIO])

  await q(
    `INSERT INTO conceptos_recepcion
       (recepcion_id, orden_compra_id, concepto_orden_id, cantidad_recibida, cantidad_rechazada, observaciones)
     VALUES (?, ?, ?, 10.00, 0.00, 'Completo')
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [recepcion.id, orden.id, conceptoOrdenTecladoId]
  )
  await q(
    `INSERT INTO conceptos_recepcion
       (recepcion_id, orden_compra_id, concepto_orden_id, cantidad_recibida, cantidad_rechazada, observaciones)
     VALUES (?, ?, ?, 5.00, 0.00, 'Completo')
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [recepcion.id, orden.id, conceptoOrdenRatonId]
  )

  // ---------- Movimientos de presupuesto ----------
  for (const [tipo, entidad, entidadId] of [
    ['reservado', 'solicitud', solicitud.id],
    ['reserva_a_compromiso', 'orden_compra', orden.id],
    ['comprometido_a_real', 'recepcion', recepcion.id]
  ]) {
    const existente = await one(
      'SELECT id FROM movimientos_presupuesto WHERE entidad = ? AND entidad_id = ? AND tipo = ? LIMIT 1',
      [entidad, entidadId, tipo]
    )
    if (!existente) {
      await q(
        `INSERT INTO movimientos_presupuesto
           (presupuesto_id, orden_compra_id, tipo, entidad, entidad_id, monto, usuario_id, comentario)
         VALUES (?, ?, ?, ?, ?, 2030.00, ?, 'Movimiento de prueba')`,
        [presupuestoMes.id, orden.id, tipo, entidad, entidadId, ADMIN_ID]
      )
    }
  }
  await q(
    `UPDATE presupuestos_centro_costo
     SET monto_reservado = 0.00, monto_comprometido = 0.00, monto_real = 2030.00
     WHERE id = ?`,
    [presupuestoMes.id]
  )

  // ---------- Factura ligada a la orden (usando UUIDs fijos y datos realistas) ----------
  const UUID_FACTURA_OK = 'c1e84c60-7a12-4a2e-b3f8-9e2a5d9f3c1a'
  await q(
    `INSERT IGNORE INTO facturas_proveedor
       (id, empresa_id, proveedor_id, serie, folio, uuid_cfdi, estado, fecha_emision,
        fecha_vencimiento, subtotal, impuestos, retenciones, total, condicion_pago_id,
        emision_tipo, orden_compra_id, created_at, updated_at)
      VALUES (?, ?, ?, 'T', '0001', ?, 'pendiente_revision', '2026-12-11',
         '2027-01-10', 1750.0000, 280.0000, 0.0000, 2030.0000, 2, 'normal', ?, NOW(), NOW())`,
    [UUID_FACTURA_OK, EMPRESA_ID, PROVEEDOR_ID, UUID_CFDI_001, orden.id]
  )

  // Conceptos de la factura ligada a la OC demo (concepto_orden_id = 468/469 de la OC)
  await q(
    `INSERT IGNORE INTO conceptos_factura
       (id, factura_id, concepto_orden_id, cantidad, precio_unitario, impuestos, base,
        importe, traslado, retencion, impuesto_id, concepto_orden_impuesto_id, created_at, updated_at)
      VALUES ('cfac-oc-001', ?, ?, 10.0000, 150.0000, 240.0000, 1500.0000,
         1740.0000, 240.0000, 0.0000, NULL, NULL, NOW(), NOW())`,
    [FACTURA_ID, 468] // concepto_orden_compra id 468 de la OC demo
  )
  await q(
    `INSERT IGNORE INTO conceptos_factura
       (id, factura_id, concepto_orden_id, cantidad, precio_unitario, impuestos, base,
        importe, traslado, retencion, impuesto_id, concepto_orden_impuesto_id, created_at, updated_at)
      VALUES ('cfac-oc-002', ?, ?, 5.0000, 50.0000, 40.0000, 250.0000,
         290.0000, 40.0000, 0.0000, NULL, NULL, NOW(), NOW())`,
    [FACTURA_ID, 469] // concepto_orden_compra id 469 de la OC demo
  )

  await q(
    `INSERT IGNORE INTO conceptos_factura_impuestos
       (id, concepto_factura_id, concepto_orden_impuesto_id, tipo_impuesto, tasa_o_cuota,
        importe, exento, created_at, updated_at)
      VALUES ('cfi-oc-001', 'cfac-oc-001', NULL, 'IVA', 16.0000, 240.0000, 0, NOW(), NOW())`
  )
  await q(
    `INSERT IGNORE INTO conceptos_factura_impuestos
       (id, concepto_factura_id, concepto_orden_impuesto_id, tipo_impuesto, tasa_o_cuota,
        importe, exento, created_at, updated_at)
      VALUES ('cfi-oc-002', 'cfac-oc-002', NULL, 'IVA', 16.0000, 40.0000, 0, NOW(), NOW())`
  )

  // ---------- Factura borrador sin orden ----------
  await q(
    `INSERT IGNORE INTO facturas_proveedor
       (id, empresa_id, proveedor_id, serie, folio, uuid_cfdi, estado, fecha_emision,
        fecha_vencimiento, subtotal, impuestos, retenciones, total, condicion_pago_id,
        emision_tipo, orden_compra_id, created_at, updated_at)
      VALUES (?, ?, ?, 'T', '0002', 'uuid-test-002', 'borrador', '2026-12-12',
         '2027-01-11', 500.0000, 80.0000, 0.0000, 580.0000, 1, 'normal', NULL, NOW(), NOW())`,
    [FACTURA_BORRADOR_ID, EMPRESA_ID, PROVEEDOR_ID]
  )
  await q(
    `INSERT IGNORE INTO conceptos_factura
       (id, factura_id, concepto_orden_id, cantidad, precio_unitario, impuestos, base,
        importe, traslado, retencion, impuesto_id, concepto_orden_impuesto_id, created_at, updated_at)
      VALUES ('cfac-test-003', ?, NULL, 2.0000, 250.0000, 80.0000, 500.0000,
         580.0000, 80.0000, 0.0000, NULL, NULL, NOW(), NOW())`,
    [FACTURA_BORRADOR_ID]
  )
  await q(
    `INSERT IGNORE INTO conceptos_factura_impuestos
       (id, concepto_factura_id, concepto_orden_impuesto_id, tipo_impuesto, tasa_o_cuota,
        importe, exento, created_at, updated_at)
      VALUES ('cfi-test-003', 'cfac-test-003', NULL, 'IVA', 16.0000, 80.0000, 0, NOW(), NOW())`
  )

  // ---------- Historial de estados (sin triggers en DB) ----------
  const historial = [
    ['solicitud', solicitud.id, null, 'pendiente_revision'],
    ['solicitud', solicitud.id, 'pendiente_revision', 'aprobada'],
    ['solicitud', solicitud.id, 'aprobada', 'en_cotizacion'],
    ['solicitud', solicitud.id, 'en_cotizacion', 'proveedor_seleccionado'],
    ['solicitud', solicitud.id, 'proveedor_seleccionado', 'orden_generada'],
    ['solicitud', solicitud.id, 'orden_generada', 'enviada_proveedor'],
    ['solicitud', solicitud.id, 'enviada_proveedor', 'completada'],
    ['cotizacion', cotizacion.id, null, 'borrador'],
    ['cotizacion', cotizacion.id, 'borrador', 'recibida'],
    ['cotizacion', cotizacion.id, 'recibida', 'seleccionada'],
    ['orden_compra', orden.id, null, 'pendiente_aprobacion'],
    ['orden_compra', orden.id, 'pendiente_aprobacion', 'generada'],
    ['orden_compra', orden.id, 'generada', 'enviada'],
    ['orden_compra', orden.id, 'enviada', 'completada'],
    ['recepcion', recepcion.id, null, 'completa']
  ]
  for (const [entidad, entidadId, anterior, nuevo] of historial) {
    const existente = await one(
      `SELECT id FROM historial_estados
       WHERE entidad = ? AND entidad_id = ? AND estado_nuevo = ? LIMIT 1`,
      [entidad, entidadId, nuevo]
    )
    if (!existente) {
      await q(
        `INSERT INTO historial_estados
           (entidad, entidad_id, estado_anterior, estado_nuevo, usuario_id, comentario)
         VALUES (?, ?, ?, ?, ?, 'Historial de prueba')`,
        [entidad, entidadId, anterior, nuevo, ADMIN_ID]
      )
    }
  }

  console.log(
    'Seed test-data: solicitud/cotización/orden/recepción/facturas + presupuesto + RBAC facturas'
  )
}

export async function down() {
  throw new Error('Seeder down not supported — test data removal is manual')
}
