// Genera artefactos de esquema desde la BD viva:
//   src/db/schema/ordenes_compras.sql   (CREATE TABLE de todas las tablas)
//   src/db/diagrams/ordenes_compra.dbml (diagrama DBML para dbdiagram.io)
// La fuente de verdad del esquema son las migraciones (src/db/migrations);
// estos archivos son documentación derivada: regenerar con `npm run db:dump-schema`
// tras aplicar migraciones nuevas. Solo esquema, sin datos (los datos viven en seeders).
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sequelize from '../src/db/db.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const fecha = new Date().toISOString().slice(0, 10)

const [tabs] = await sequelize.query('SHOW TABLES')
const tablas = tabs
  .map((r) => Object.values(r)[0])
  .filter((t) => !['sequelizemeta', 'sequelizemetaseeders'].includes(t.toLowerCase()))
tablas.sort()

// ---------- SQL ----------
let sql = `-- Esquema generado automáticamente por scripts/generar-esquema.mjs (${fecha})
-- Fuente de verdad: migraciones en src/db/migrations. No editar a mano.
-- Solo estructura (sin datos): la carga inicial vive en src/db/seeders.

SET FOREIGN_KEY_CHECKS = 0;

`
for (const tabla of tablas) {
  const [rows] = await sequelize.query(`SHOW CREATE TABLE \`${tabla}\``)
  sql += `DROP TABLE IF EXISTS \`${tabla}\`;\n${rows[0]['Create Table']};\n\n`
}
sql += 'SET FOREIGN_KEY_CHECKS = 1;\n'
writeFileSync(join(root, 'src/db/schema/ordenes_compras.sql'), sql)

// ---------- DBML ----------
const tipoDbml = (columnType) => {
  const t = columnType.toLowerCase()
  if (t.startsWith('enum') || t.startsWith('set')) return 'varchar(255)'
  if (t.startsWith('tinyint(1)')) return 'boolean'
  if (t.startsWith('tinyint')) return 'integer'
  if (t.startsWith('int') || t.startsWith('integer')) return 'integer'
  if (t.startsWith('bigint')) return 'bigint'
  if (t.startsWith('decimal') || t.startsWith('numeric')) return t
  if (t.startsWith('float') || t.startsWith('double')) return 'decimal'
  if (t.startsWith('varchar') || t.startsWith('char')) return t
  if (t.includes('text')) return 'text'
  if (t.startsWith('datetime') || t.startsWith('timestamp')) return 'timestamp'
  if (t.startsWith('date')) return 'date'
  if (t.startsWith('time')) return 'time'
  if (t.startsWith('json')) return 'json'
  if (t.includes('blob')) return 'blob'
  return 'varchar(255)'
}

const [cols] = await sequelize.query(
  `SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, EXTRA
   FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE()
   ORDER BY TABLE_NAME, ORDINAL_POSITION`
)
const [unicos] = await sequelize.query(
  `SELECT TABLE_NAME, INDEX_NAME, COLUMN_NAME FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND NON_UNIQUE = 0 AND INDEX_NAME != 'PRIMARY'`
)
const porIndice = new Map()
for (const r of unicos) {
  const clave = `${r.TABLE_NAME}.${r.INDEX_NAME}`
  porIndice.set(clave, [...(porIndice.get(clave) || []), r.COLUMN_NAME])
}
const colsUnicas = new Set(
  unicos
    .filter((r) => porIndice.get(`${r.TABLE_NAME}.${r.INDEX_NAME}`).length === 1)
    .map((r) => `${r.TABLE_NAME}.${r.COLUMN_NAME}`)
)

const porTabla = new Map()
for (const c of cols) {
  if (!porTabla.has(c.TABLE_NAME)) porTabla.set(c.TABLE_NAME, [])
  porTabla.get(c.TABLE_NAME).push(c)
}

let dbml = `// Generado automáticamente por scripts/generar-esquema.mjs (${fecha})
// Fuente de verdad: migraciones en src/db/migrations. No editar a mano.

`
for (const tabla of tablas) {
  dbml += `Table ${tabla} {\n`
  for (const c of porTabla.get(tabla) || []) {
    const attrs = []
    if (c.COLUMN_KEY === 'PRI') attrs.push('pk')
    if (c.IS_NULLABLE === 'NO' && c.COLUMN_KEY !== 'PRI') attrs.push('not null')
    if (colsUnicas.has(`${tabla}.${c.COLUMN_NAME}`)) attrs.push('unique')
    if (c.COLUMN_TYPE.toLowerCase().startsWith('enum')) {
      const valores = c.COLUMN_TYPE.slice(5, -1).replaceAll("'", '')
      attrs.push(`note: 'enum: ${valores}'`)
    }
    dbml += `  ${c.COLUMN_NAME} ${tipoDbml(c.COLUMN_TYPE)}${attrs.length ? ` [${attrs.join(', ')}]` : ''}\n`
  }
  dbml += '}\n\n'
}

const [refs] = await sequelize.query(
  `SELECT rc.CONSTRAINT_NAME, rc.TABLE_NAME, rc.REFERENCED_TABLE_NAME, rc.DELETE_RULE,
          kcu.COLUMN_NAME, kcu.REFERENCED_COLUMN_NAME, kcu.ORDINAL_POSITION
   FROM information_schema.REFERENTIAL_CONSTRAINTS rc
   JOIN information_schema.KEY_COLUMN_USAGE kcu
     ON kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
    AND kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME
    AND kcu.TABLE_NAME = rc.TABLE_NAME
   WHERE rc.CONSTRAINT_SCHEMA = DATABASE()
   ORDER BY rc.TABLE_NAME, rc.CONSTRAINT_NAME, kcu.ORDINAL_POSITION`
)
const porRef = new Map()
for (const r of refs) {
  if (!porRef.has(r.CONSTRAINT_NAME)) {
    porRef.set(r.CONSTRAINT_NAME, { ...r, columnas: [], refColumnas: [] })
  }
  const g = porRef.get(r.CONSTRAINT_NAME)
  g.columnas.push(r.COLUMN_NAME)
  g.refColumnas.push(r.REFERENCED_COLUMN_NAME)
}
for (const g of porRef.values()) {
  const accion = g.DELETE_RULE.toLowerCase()
  dbml += `Ref: ${g.TABLE_NAME}.${g.columnas.join(', ')} > ${g.REFERENCED_TABLE_NAME}.${g.refColumnas.join(', ')} [delete: ${accion}]\n`
}
writeFileSync(join(root, 'src/db/diagrams/ordenes_compra.dbml'), dbml)

console.log(`Esquema generado: ${tablas.length} tablas, ${porRef.size} FKs`)
await sequelize.close()
