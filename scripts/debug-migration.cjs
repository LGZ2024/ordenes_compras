import('mysql2/promise')
  .then(async (mysql) => {
    const c = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      database: 'ordenes_compra'
    })

    // Step 1: Create facturas_proveedor first
    await c.execute(`CREATE TABLE facturas_proveedor (
    id CHAR(36) NOT NULL PRIMARY KEY,
    empresa_id INTEGER NOT NULL,
    proveedor_id INTEGER NOT NULL,
    serie VARCHAR(20) NOT NULL,
    folio VARCHAR(20) NOT NULL,
    uuid_cfdi VARCHAR(36),
    estado ENUM('borrador','pendiente_revision','aprobada','rechazada','cancelada') NOT NULL DEFAULT 'borrador',
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    subtotal DECIMAL(14,4) NOT NULL DEFAULT 0,
    impuestos DECIMAL(14,4) NOT NULL DEFAULT 0,
    retenciones DECIMAL(14,4) NOT NULL DEFAULT 0,
    total DECIMAL(14,4) NOT NULL,
    condicion_pago_id INTEGER,
    emision_tipo ENUM('normal','reimpresa','correccion') NOT NULL DEFAULT 'normal',
    created_at DATE NOT NULL,
    updated_at DATE NOT NULL
  ) ENGINE=InnoDB CHARSET=utf8mb4`)
    console.log('facturas_proveedor created')

    // Step 2: Create conceptos_factura
    try {
      await c.execute(`CREATE TABLE conceptos_factura (
      id CHAR(36) NOT NULL PRIMARY KEY,
      factura_id CHAR(36) NOT NULL,
      concepto_orden_id INT,
      cantidad DECIMAL(14,4) NOT NULL,
      precio_unitario DECIMAL(14,4) NOT NULL,
      impuestos DECIMAL(14,4) NOT NULL DEFAULT 0,
      base DECIMAL(14,4) NOT NULL,
      importe DECIMAL(14,4) NOT NULL,
      traslado DECIMAL(14,4) NOT NULL,
      retencion DECIMAL(14,4) NOT NULL,
      impuesto_id CHAR(36),
      concepto_orden_impuesto_id CHAR(36),
      created_at DATE NOT NULL,
      updated_at DATE NOT NULL,
      UNIQUE INDEX idx_conceptos_factura_factura (factura_id)
    ) ENGINE=InnoDB CHARSET=utf8mb4`)
      console.log('conceptos_factura created')
    } catch (e) {
      console.error('conceptos_factura error:', e.message)
    }

    // Step 3: Add FK constraint
    try {
      await c.execute(
        `ALTER TABLE conceptos_factura ADD CONSTRAINT fk_conceptos_factura_factura FOREIGN KEY (factura_id) REFERENCES facturas_proveedor (id)`
      )
      console.log('FK added')
    } catch (e) {
      console.error('FK error:', e.message)
    }

    await c.end()
  })
  .catch((e) => console.error('fatal', e.message))
