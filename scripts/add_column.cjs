const { Sequelize } = require('sequelize')
const seq =
  require('../src/db/db.js').sequelize || new Sequelize('mysql://root@localhost/ordenes_compra')

seq
  .query(
    "ALTER TABLE conceptos_factura_impuestos ADD COLUMN naturaleza ENUM('traslado', 'retencion') NOT NULL DEFAULT 'traslado' AFTER exento;"
  )
  .then(() => {
    console.log('Column added successfully')
    process.exit(0)
  })
  .catch((err) => {
    console.error('Error:', err.message)
    process.exit(1)
  })
