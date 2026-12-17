import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('factura documentos migration', () => {
  it('creates factura_documentos with UUID FK and pdf/xml enum', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(expect.arrayContaining(['factura_documentos']))

    const [cols] = await sequelize.query(
      "SHOW COLUMNS FROM factura_documentos WHERE Field = 'factura_id'"
    )
    expect(cols).toHaveLength(1)
    expect(cols[0].Type).toContain('char(36)')

    const [refs] = await sequelize.query(
      `SELECT REFERENCED_TABLE_NAME AS ref FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'factura_documentos'
         AND COLUMN_NAME = 'factura_id'`
    )
    expect(refs.map((r) => r.ref)).toEqual(['facturas_proveedor'])

    const [tipoCol] = await sequelize.query(
      "SHOW COLUMNS FROM factura_documentos WHERE Field = 'tipo'"
    )
    expect(tipoCol[0].Type).toContain('pdf')
    expect(tipoCol[0].Type).toContain('xml')
  })
})
