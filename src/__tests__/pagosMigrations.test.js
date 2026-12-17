import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('pagos migration', () => {
  it('creates pagos and aplicaciones_pago with UUID factura FK', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(expect.arrayContaining(['pagos', 'aplicaciones_pago']))

    const [cols] = await sequelize.query(
      "SHOW COLUMNS FROM aplicaciones_pago WHERE Field = 'factura_id'"
    )
    expect(cols).toHaveLength(1)
    expect(cols[0].Type).toContain('char(36)')

    const [refs] = await sequelize.query(
      `SELECT DISTINCT REFERENCED_TABLE_NAME AS ref FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'aplicaciones_pago'
         AND REFERENCED_TABLE_NAME IS NOT NULL`
    )
    expect(refs.map((r) => r.ref)).toEqual(
      expect.arrayContaining(['pagos', 'facturas_proveedor'])
    )
  })

  it('keeps pagos FK to monedas and CHECK constraints', async () => {
    const [fk] = await sequelize.query(
      `SELECT REFERENCED_TABLE_NAME AS ref FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'pagos' AND COLUMN_NAME = 'moneda'`
    )
    expect(fk.map((r) => r.ref)).toEqual(['monedas'])

    const [checks] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'pagos'`
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(3)
  })
})
