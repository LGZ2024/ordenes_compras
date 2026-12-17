import seq from '../src/db/db.js'

await seq.query(
  "ALTER TABLE conceptos_factura_impuestos ADD COLUMN naturaleza ENUM('traslado', 'retencion') NOT NULL DEFAULT 'traslado' AFTER exento;"
)
console.log('Column added successfully')
process.exit(0)
