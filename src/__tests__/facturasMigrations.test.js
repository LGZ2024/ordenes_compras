import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'
import migration from '../db/migrations/20261214000003-reconcile-facturas-schema.cjs'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const columns = async (table) => {
  const [rows] = await sequelize.query(
    `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table`,
    { replacements: { table } }
  )
  return new Map(rows.map((row) => [row.COLUMN_NAME, row]))
}

const fkCount = async (table, column, refTable) => {
  const [rows] = await sequelize.query(
    `SELECT COUNT(*) AS n
     FROM information_schema.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :table
       AND COLUMN_NAME = :column
       AND REFERENCED_TABLE_NAME = :refTable`,
    { replacements: { table, column, refTable } }
  )
  return Number(rows[0].n)
}

describeDb('facturas remediation migration', () => {
  it('reconciles factura columns, types, FKs and indexes', async () => {
    const facturas = await columns('facturas_proveedor')
    expect(facturas.get('moneda')?.COLUMN_TYPE).toContain('char(3)')
    expect(facturas.get('tipo_cambio_mxn')?.COLUMN_TYPE).toContain('decimal(18,8)')
    expect(facturas.get('motivo_rechazo')?.COLUMN_TYPE).toContain('text')
    expect(facturas.get('motivo_cancelacion')?.COLUMN_TYPE).toContain('text')
    expect(facturas.get('revisado_por')?.COLUMN_TYPE).toContain('int')
    expect(facturas.get('fecha_revision')?.COLUMN_TYPE).toContain('datetime')
    expect(facturas.get('orden_compra_id')?.IS_NULLABLE).toBe('YES')

    expect(
      await fkCount('facturas_proveedor', 'orden_compra_id', 'ordenes_compra')
    ).toBeGreaterThan(0)
    expect(await fkCount('facturas_proveedor', 'revisado_por', 'usuarios')).toBeGreaterThan(0)

    const indexColumns = async (table, indexName) => {
      const [rows] = await sequelize.query(
        `SELECT COLUMN_NAME
         FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND INDEX_NAME = :indexName
         ORDER BY SEQ_IN_INDEX`,
        { replacements: { table, indexName } }
      )
      return rows.map((row) => row.COLUMN_NAME)
    }

    expect(await indexColumns('facturas_proveedor', 'idx_facturas_orden')).toEqual([
      'orden_compra_id'
    ])
    expect(await indexColumns('facturas_proveedor', 'uq_factura_uuid_cfdi')).toEqual(['uuid_cfdi'])

    const conceptos = await columns('conceptos_factura')
    expect(conceptos.get('concepto_orden_id')?.COLUMN_TYPE).toBe('int(11)')
    expect(conceptos.get('concepto_orden_impuesto_id')?.COLUMN_TYPE).toBe('int(11)')
    expect(
      await fkCount('conceptos_factura', 'concepto_orden_id', 'conceptos_orden_compra')
    ).toBeGreaterThan(0)
    expect(
      await fkCount('conceptos_factura', 'concepto_orden_impuesto_id', 'conceptos_orden_impuestos')
    ).toBeGreaterThan(0)

    const impuestos = await columns('conceptos_factura_impuestos')
    expect(impuestos.get('concepto_orden_impuesto_id')?.COLUMN_TYPE).toBe('int(11)')
    expect(impuestos.get('naturaleza')?.COLUMN_TYPE).toContain('traslado')
    expect(impuestos.get('naturaleza')?.IS_NULLABLE).toBe('NO')
    expect(
      await fkCount(
        'conceptos_factura_impuestos',
        'concepto_orden_impuesto_id',
        'conceptos_orden_impuestos'
      )
    ).toBeGreaterThan(0)

    expect(
      await indexColumns('conceptos_factura_impuestos', 'uq_concepto_factura_tipo_impuesto')
    ).toEqual(['concepto_factura_id', 'tipo_impuesto', 'naturaleza'])
  })

  it('adds uuid audit key to historial_estados and keeps entidad_id nullable', async () => {
    const historial = await columns('historial_estados')
    expect(historial.get('entidad_id')?.IS_NULLABLE).toBe('YES')
    expect(historial.get('entidad_uuid')?.COLUMN_TYPE).toContain('char(36)')
    expect(historial.get('entidad_uuid')?.IS_NULLABLE).toBe('YES')
  })

  it('installs no triggers on factura tables', async () => {
    const [rows] = await sequelize.query(
      `SELECT COUNT(*) AS n
       FROM information_schema.TRIGGERS
       WHERE TRIGGER_SCHEMA = DATABASE()
         AND EVENT_OBJECT_TABLE IN ('facturas_proveedor','conceptos_factura','conceptos_factura_impuestos')`
    )
    expect(Number(rows[0].n)).toBe(0)
  })

  it('up() is idempotent and down() fails closed', async () => {
    await migration.up(sequelize.getQueryInterface())
    await migration.up(sequelize.getQueryInterface())
    const facturas = await columns('facturas_proveedor')
    expect(facturas.has('moneda')).toBe(true)
    await expect(migration.down(sequelize.getQueryInterface())).rejects.toThrow(/Rollback manual/)
  })
})
