import('mysql2/promise')
  .then(async (mysql) => {
    const c = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      database: 'ordenes_compra'
    })
    await c.execute('DROP TABLE IF EXISTS conceptos_factura')
    await c.execute(
      'CREATE TABLE conceptos_factura (id CHAR(36) NOT NULL PRIMARY KEY, factura_id CHAR(36) NOT NULL, concepto_orden_id INT, cantidad DECIMAL(14,4) NOT NULL, precio_unitario DECIMAL(14,4) NOT NULL, impuestos DECIMAL(14,4) NOT NULL DEFAULT 0, base DECIMAL(14,4) NOT NULL, importe DECIMAL(14,4) NOT NULL, traslado DECIMAL(14,4) NOT NULL, retencion DECIMAL(14,4) NOT NULL, impuesto_id CHAR(36), concepto_orden_impuesto_id CHAR(36), created_at DATE NOT NULL, updated_at DATE NOT NULL) ENGINE=InnoDB CHARSET=utf8mb4'
    )
    console.log('created')
    await c.end()
  })
  .catch((e) => console.error('err', e.message))
