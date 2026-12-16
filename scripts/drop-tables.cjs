import('mysql2')
  .then(async (mysql) => {
    const { createPool } = mysql
    const pool = createPool({
      host: 'localhost',
      port: 3306,
      user: 'root',
      database: 'ordenes_compra',
      password: '',
      connectTimeout: 60000
    })
    await new Promise((resolve, reject) => {
      pool.query('DROP TABLE IF EXISTS conceptos_factura_impuestos', (err) => {
        if (err) reject(err)
      })
      pool.query('DROP TABLE IF EXISTS conceptos_factura', (err) => {
        if (err) reject(err)
      })
      pool.query('DROP TABLE IF EXISTS facturas_proveedor', (err) => {
        if (err) reject(err)
      })
    })
    pool.end()
    console.log('Tables dropped')
  })
  .catch((e) => console.error('Error:', e.message))
