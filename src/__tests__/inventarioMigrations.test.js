import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('inventario migration', () => {
  it('creates movimientos_inventario and inventario_existencias', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining(['movimientos_inventario', 'inventario_existencias'])
    )
  })

  it('keeps composite PK and unique indexes from the models', async () => {
    const [pkIdx] = await sequelize.query(
      "SHOW INDEX FROM inventario_existencias WHERE Key_name = 'PRIMARY'"
    )
    expect(pkIdx.map((row) => row.Column_name)).toEqual(['almacen_id', 'producto_id'])

    const [uqIdx] = await sequelize.query(
      "SHOW INDEX FROM movimientos_inventario WHERE Key_name = 'uq_movimiento_inventario_recepcion'"
    )
    expect(uqIdx.map((row) => row.Column_name)).toEqual(['concepto_recepcion_id'])
  })

  it('keeps FKs and the non-negative existencia CHECK', async () => {
    const [fks] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario'
         AND REFERENCED_TABLE_NAME IS NOT NULL`
    )
    expect(Number(fks[0].n)).toBeGreaterThanOrEqual(3)

    const [checks] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'inventario_existencias'`
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(1)
  })

  it('creates solicitudes_inventario tables with tipo CHECK and movimiento FK', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining(['solicitudes_inventario', 'solicitudes_inventario_detalle'])
    )

    const [checks] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_inventario'`
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(1)

    const [fk] = await sequelize.query(
      `SELECT REFERENCED_TABLE_NAME AS ref FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario'
         AND CONSTRAINT_NAME = 'fk_movinv_solicitud_detalle'`
    )
    expect(fk.map((r) => r.ref)).toEqual(['solicitudes_inventario_detalle'])
  })

  it('adds centro_costo_id with FK and index to movimientos', async () => {
    const [cols] = await sequelize.query(
      "SHOW COLUMNS FROM movimientos_inventario WHERE Field = 'centro_costo_id'"
    )
    expect(cols).toHaveLength(1)
    expect(cols[0].Null).toBe('YES')

    const [fk] = await sequelize.query(
      `SELECT REFERENCED_TABLE_NAME AS ref FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario'
         AND CONSTRAINT_NAME = 'fk_movinv_centro_costo'`
    )
    expect(fk.map((r) => r.ref)).toEqual(['centros_costos'])

    const [idx] = await sequelize.query(
      "SHOW INDEX FROM movimientos_inventario WHERE Key_name = 'idx_movimientos_centro'"
    )
    expect(idx.map((row) => row.Column_name)).toEqual(['centro_costo_id'])
  })
})
