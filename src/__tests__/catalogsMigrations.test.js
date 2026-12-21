import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('catalogs migration', () => {
  it('creates the eight catalog tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'condiciones_pago',
        'monedas',
        'unidades_medida',
        'proveedores',
        'productos',
        'servicios',
        'almacenes',
        'centros_costos'
      ])
    )
  })

  it('keeps critical unique indexes', async () => {
    const [prodIdx] = await sequelize.query(
      "SHOW INDEX FROM productos WHERE Key_name = 'uq_producto_sku'"
    )
    expect(prodIdx.map((row) => row.Column_name)).toEqual(['sku'])

    const [provIdx] = await sequelize.query(
      "SHOW INDEX FROM proveedores WHERE Key_name = 'uq_proveedores_rfc'"
    )
    expect(provIdx).toHaveLength(1)
    expect(provIdx[0].Column_name).toBe('rfc')

    const [almIdx] = await sequelize.query(
      "SHOW INDEX FROM almacenes WHERE Key_name = 'uq_almacen_empresa_codigo'"
    )
    expect(almIdx.map((row) => row.Column_name)).toEqual(['empresa_id', 'codigo'])
  })

  it('matches the schema on NOT NULL, CHECKs, FKs and uniques', async () => {
    // minor#4: activo NOT NULL like schema/model (almacenes, centros_costos)
    for (const table of ['almacenes', 'centros_costos']) {
      const [rows] = await sequelize.query(`SHOW COLUMNS FROM \`${table}\` WHERE Field = 'activo'`)
      expect(rows[0].Null).toBe('NO')
    }

    // CHECKs vigentes (los de precio_referencia se eliminaron con la columna)
    const [checks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_NAME IN ('chk_monedas_decimales','chk_condiciones_dias')"
    )
    expect(Number(checks[0].n)).toBe(2)

    // minor#13: FKs from productos to unidades/monedas (empresa se globalizó en 2026121715)
    const [fks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND REFERENCED_TABLE_NAME IS NOT NULL"
    )
    expect(Number(fks[0].n)).toBe(2)

    // moneda de facturas referencia el catalogo (resto de tablas ya lo tenian)
    const [facFk] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'facturas_proveedor'
         AND COLUMN_NAME = 'moneda' AND REFERENCED_TABLE_NAME = 'monedas'`
    )
    expect(Number(facFk[0].n)).toBe(1)

    // minor#13: unidades/condiciones column uniques (schema auto-names)
    const [uni] = await sequelize.query(
      "SELECT COUNT(DISTINCT CONCAT(TABLE_NAME, '.', COLUMN_NAME)) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND NON_UNIQUE = 0 AND ((TABLE_NAME = 'unidades_medida' AND COLUMN_NAME IN ('codigo','nombre')) OR (TABLE_NAME = 'condiciones_pago' AND COLUMN_NAME = 'nombre'))"
    )
    expect(Number(uni[0].n)).toBe(3)
  })

  it('almacenes has es_default column', async () => {
    const [cols] = await sequelize.query("SHOW COLUMNS FROM almacenes WHERE Field = 'es_default'")
    expect(cols).toHaveLength(1)
    expect(cols[0].Null).toBe('NO')
  })
})
