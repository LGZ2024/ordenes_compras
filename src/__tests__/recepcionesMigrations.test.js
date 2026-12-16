import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'
import migration from '../db/migrations/20261211000001-create-recepciones.cjs'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('recepciones migration', () => {
  it('creates the two receipt tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(expect.arrayContaining(['recepciones', 'conceptos_recepcion']))
  })

  it('enforces enum, folio unique, soft delete, order index and FKs', async () => {
    const [estadoCol] = await sequelize.query(
      "SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'recepciones' AND COLUMN_NAME = 'estado'"
    )
    expect(String(estadoCol[0].COLUMN_TYPE)).toContain('parcial')
    expect(String(estadoCol[0].COLUMN_TYPE)).toContain('completa')
    expect(String(estadoCol[0].COLUMN_TYPE)).toContain('rechazada')

    const [delCol] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'recepciones' AND COLUMN_NAME = 'deleted_at'"
    )
    expect(Number(delCol[0].n)).toBe(1)

    const [folioIdx] = await sequelize.query(
      "SHOW INDEX FROM recepciones WHERE Key_name = 'uq_recepciones_folio'"
    )
    expect(folioIdx.length).toBeGreaterThan(0)

    const [ordenIdx] = await sequelize.query(
      "SHOW INDEX FROM recepciones WHERE Key_name = 'idx_recepciones_orden'"
    )
    expect(ordenIdx.length).toBeGreaterThan(0)

    const [ordenFk] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'recepciones' AND COLUMN_NAME = 'orden_compra_id' AND REFERENCED_TABLE_NAME = 'ordenes_compra'"
    )
    expect(Number(ordenFk[0].n)).toBeGreaterThan(0)

    const [usuarioFk] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'recepciones' AND COLUMN_NAME = 'recibido_por' AND REFERENCED_TABLE_NAME = 'usuarios'"
    )
    expect(Number(usuarioFk[0].n)).toBeGreaterThan(0)

    const [almacenFk] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'recepciones' AND COLUMN_NAME = 'almacen_id' AND REFERENCED_TABLE_NAME = 'almacenes'"
    )
    expect(Number(almacenFk[0].n)).toBeGreaterThan(0)
  })

  it('enforces concept CHECKs, unique line and composite FKs', async () => {
    const [checks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_recepcion' AND CONSTRAINT_NAME IN ('chk_rc_recibida','chk_rc_rechazada')"
    )
    expect(Number(checks[0].n)).toBe(2)

    const [lineIdx] = await sequelize.query(
      "SHOW INDEX FROM conceptos_recepcion WHERE Key_name = 'uq_recepcion_concepto_orden'"
    )
    expect(lineIdx.length).toBeGreaterThan(0)

    const [compFks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_recepcion' AND CONSTRAINT_NAME IN ('fk_concepto_recepcion_recepcion','fk_concepto_recepcion_orden') AND CONSTRAINT_TYPE = 'FOREIGN KEY'"
    )
    expect(Number(compFks[0].n)).toBe(2)

    const [compRec] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_recepcion' AND CONSTRAINT_NAME = 'fk_concepto_recepcion_recepcion' AND REFERENCED_TABLE_NAME = 'recepciones'"
    )
    expect(Number(compRec[0].n)).toBe(2)

    const [compOrd] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_recepcion' AND CONSTRAINT_NAME = 'fk_concepto_recepcion_orden' AND REFERENCED_TABLE_NAME = 'conceptos_orden_compra'"
    )
    expect(Number(compOrd[0].n)).toBe(2)
  })

  it('installs no triggers on the receipt tables', async () => {
    const [trg] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE() AND EVENT_OBJECT_TABLE IN ('recepciones','conceptos_recepcion')"
    )
    expect(Number(trg[0].n)).toBe(0)
  })

  it('up() is idempotent and down() fails closed', async () => {
    await migration.up(sequelize.getQueryInterface())
    await migration.up(sequelize.getQueryInterface())
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(expect.arrayContaining(['recepciones']))
    await expect(migration.down(sequelize.getQueryInterface())).rejects.toThrow(/Rollback manual/)
    const after = await sequelize.getQueryInterface().showAllTables()
    expect(after).toEqual(expect.arrayContaining(['recepciones', 'conceptos_recepcion']))
  })
})
