import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('solicitudes migration', () => {
  it('creates the four solicitudes tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'solicitudes_compra',
        'conceptos_solicitud',
        'solicitud_aprobaciones',
        'historial_estados'
      ])
    )
  })

  it('keeps folio unique, estado enum and composite FKs', async () => {
    const [folioIdx] = await sequelize.query(
      "SHOW INDEX FROM solicitudes_compra WHERE Key_name = 'uq_solicitudes_folio'"
    )
    expect(folioIdx).toHaveLength(1)

    const [estado] = await sequelize.query(
      "SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra' AND COLUMN_NAME = 'estado'"
    )
    expect(estado[0].COLUMN_TYPE).toContain('pendiente_revision')
    expect(estado[0].COLUMN_TYPE).toContain('completada')

    const [compositeFk] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra' AND COLUMN_NAME IN ('solicitante_id','empresa_id') AND REFERENCED_TABLE_NAME = 'usuario_empresas'"
    )
    expect(Number(compositeFk[0].n)).toBe(2)

    const [nivelIdx] = await sequelize.query(
      "SHOW INDEX FROM solicitud_aprobaciones WHERE Key_name = 'uq_solicitud_aprobacion_nivel'"
    )
    expect(nivelIdx).toHaveLength(2)
  })
})
