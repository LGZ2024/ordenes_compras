export async function up({ context: queryInterface }) {
  const seq = queryInterface.sequelize

  // Get any empresa (first one)
  const [empresas] = await seq.query('SELECT id FROM empresas LIMIT 1')
  const adminEmpresaId = empresas[0] ? empresas[0].id : 1

  // Get any proveedor (first one)
  const [proveedores] = await seq.query('SELECT id FROM proveedores LIMIT 1')
  const adminProveedorId = proveedores[0] ? proveedores[0].id : 1

  // Get the demo completed order that is not closed (OC-TEST-001, ID 540)
  const [ordenes] = await seq.query(
    "SELECT id, proveedor_id, moneda, tipo_cambio_mxn FROM ordenes_compra WHERE folio = 'OC-TEST-001' AND estado = 'completada' AND facturacion_cerrada_en IS NULL LIMIT 1"
  )
  const orden = ordenes[0] || null
  const ordenId = orden ? orden.id : null
  const ordenProveedorId = orden ? orden.proveedor_id : adminProveedorId
  const ordenMoneda = orden ? orden.moneda : 'MXN'
  const ordenTipoCambio = orden ? Number(orden.tipo_cambio_mxn) : 1

  // Fixed UUIDs (v4 format) – stable across runs, no random generation
  const UUID_CFDI_001 = 'd2b1f3a9-5e6c-4a8d-b2f1-7c3e9a0d5f2b'
  const UUID_CFDI_002 = 'a3f8e2d4-1b9c-4f6a-8d3e-5f2b6c9a1d7e'

  // Factura 1: borrador – ligada a la OC demo
  await queryInterface.bulkInsert(
    'facturas_proveedor',
    [
      {
        id: 'fact-A-001',
        empresa_id: adminEmpresaId,
        proveedor_id: ordenProveedorId,
        serie: 'X',
        folio: '0001',
        uuid_cfdi: UUID_CFDI_001,
        estado: 'borrador',
        fecha_emision: new Date('2026-12-10'),
        fecha_vencimiento: new Date('2026-12-17'),
        subtotal: 1200.0,
        impuestos: 240.0,
        retenciones: 0,
        total: 1440.0,
        condicion_pago_id: 1,
        emision_tipo: 'normal',
        orden_compra_id: ordenId,
        moneda: ordenMoneda,
        tipo_cambio_mxn: ordenTipoCambio,
        created_at: new Date(),
        updated_at: new Date()
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  // Factura 2: pendiente_revision – sin orden
  await queryInterface.bulkInsert(
    'facturas_proveedor',
    [
      {
        id: 'fact-B-001',
        empresa_id: adminEmpresaId,
        proveedor_id: adminProveedorId,
        serie: 'Y',
        folio: '0002',
        uuid_cfdi: UUID_CFDI_002,
        estado: 'pendiente_revision',
        fecha_emision: new Date('2026-12-11'),
        fecha_vencimiento: new Date('2026-12-18'),
        subtotal: 850.5,
        impuestos: 170.1,
        retenciones: 0,
        total: 1020.6,
        condicion_pago_id: 1,
        emision_tipo: 'normal',
        orden_compra_id: null,
        moneda: 'MXN',
        tipo_cambio_mxn: 1,
        created_at: new Date(),
        updated_at: new Date()
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  // Conceptos para factura 1 (borrador): 2 líneas ligadas a conceptos_orden_compra de la OC demo
  // IDs 468 y 469 son los conceptos de la orden OC‑TEST‑001 (demo)
  const conceptoOrdenId1 = ordenId !== null ? 468 : null // concepto_orden_compra id 468 de la OC demo
  const conceptoOrdenId2 = ordenId !== null ? 469 : null // concepto_orden_compra id 469 de la OC demo
  await queryInterface.bulkInsert(
    'conceptos_factura',
    [
      {
        id: 'concept-001',
        factura_id: 'fact-A-001',
        concepto_orden_id: conceptoOrdenId1,
        cantidad: 10.0,
        precio_unitario: 120.0,
        base: 1200.0,
        importe: 1200.0,
        traslado: 240.0,
        retencion: 0,
        impuesto_id: null,
        concepto_orden_impuesto_id: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 'concept-002',
        factura_id: 'fact-A-001',
        concepto_orden_id: conceptoOrdenId2,
        cantidad: 5.0,
        precio_unitario: 50.0,
        base: 250.0,
        importe: 250.0,
        traslado: 50.0,
        retencion: 0,
        impuesto_id: null,
        concepto_orden_impuesto_id: null,
        created_at: new Date(),
        updated_at: new Date()
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  // Conceptos para factura 2 (pendiente_revision): 1 línea sin orden
  await queryInterface.bulkInsert(
    'conceptos_factura',
    [
      {
        id: 'concept-003',
        factura_id: 'fact-B-001',
        concepto_orden_id: null,
        cantidad: 8.0,
        precio_unitario: 106.3125,
        base: 850.5,
        importe: 850.5,
        traslado: 170.1,
        retencion: 0,
        impuesto_id: null,
        concepto_orden_impuesto_id: null,
        created_at: new Date(),
        updated_at: new Date()
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  // Impuestos para concepto-001 – añadir campo naturaleza
  await queryInterface.bulkInsert(
    'conceptos_factura_impuestos',
    [
      {
        id: 'impu-001',
        concepto_factura_id: 'concept-001',
        concepto_orden_impuesto_id: null,
        tipo_impuesto: 'IVA',
        tasa_o_cuota: 20.0,
        importe: 240.0,
        exento: false,
        naturaleza: 'producto'
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  // Impuestos para concepto-002 – añadir campo naturaleza
  await queryInterface.bulkInsert(
    'conceptos_factura_impuestos',
    [
      {
        id: 'impu-002',
        concepto_factura_id: 'concept-002',
        concepto_orden_impuesto_id: null,
        tipo_impuesto: 'IVA',
        tasa_o_cuota: 20.0,
        importe: 50.0,
        exento: false,
        naturaleza: 'producto'
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  // Impuestos para concepto-003 – añadir campo naturaleza
  await queryInterface.bulkInsert(
    'conceptos_factura_impuestos',
    [
      {
        id: 'impu-003',
        concepto_factura_id: 'concept-003',
        concepto_orden_impuesto_id: null,
        tipo_impuesto: 'ISR',
        tasa_o_cuota: 10.0,
        importe: 85.05,
        exento: false,
        naturaleza: 'servicio'
      }
    ],
    { validation: false, ignoreDuplicates: true }
  )

  console.log('Seed facturas: 2 facturas, 3 conceptos, 3 impuestos (con naturaleza)')
}

export async function down() {
  throw new Error(
    'Migration down not supported — cannot drop facturas tables due to FK dependencies'
  )
}
