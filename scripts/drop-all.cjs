import('mysql2/promise')
  .then(async (mysql) => {
    const c = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      database: 'ordenes_compra'
    })
    await c.execute(
      'DROP TABLE IF EXISTS conceptos_factura_impuestos, conceptos_factura, facturas_proveedor'
    )
    console.log('dropped')
    await c.end()
  })
  .catch((e) => console.error('err', e.message))
