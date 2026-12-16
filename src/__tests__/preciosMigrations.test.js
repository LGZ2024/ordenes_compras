import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('proveedor precios migration', () => {
  it('creates both price junction tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(expect.arrayContaining(['proveedor_productos', 'proveedor_servicios']))
  })

  it('keeps composite PKs and checks', async () => {
    const [pk] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedor_productos' AND COLUMN_NAME IN ('proveedor_id','producto_id') AND CONSTRAINT_NAME = 'PRIMARY'"
    )
    expect(Number(pk[0].n)).toBe(2)

    const [pk2] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedor_servicios' AND COLUMN_NAME IN ('proveedor_id','servicio_id') AND CONSTRAINT_NAME = 'PRIMARY'"
    )
    expect(Number(pk2[0].n)).toBe(2)

    const [checks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME IN ('proveedor_productos','proveedor_servicios') AND CHECK_CLAUSE LIKE '%>=%'"
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(5)
  })
})
