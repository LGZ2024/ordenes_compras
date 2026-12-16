import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC migrations', () => {
  it('creates the nine module tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'empresas',
        'roles',
        'usuarios',
        'usuario_empresas',
        'modulos',
        'permisos',
        'acciones',
        'rol_permisos',
        'permiso_acciones'
      ])
    )
  })

  it('keeps the user and empresa unique indexes', async () => {
    const [userIndexes] = await sequelize.query(
      "SHOW INDEX FROM usuarios WHERE Key_name IN ('usuario', 'correo')"
    )
    const [empresaIndexes] = await sequelize.query(
      "SHOW INDEX FROM empresas WHERE Key_name = 'uq_empresas_rfc'"
    )
    expect(userIndexes.map((row) => row.Key_name)).toEqual(
      expect.arrayContaining(['usuario', 'correo'])
    )
    expect(empresaIndexes).toHaveLength(1)
  })
})
