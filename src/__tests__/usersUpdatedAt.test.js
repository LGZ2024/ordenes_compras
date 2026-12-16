import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC updated_at ON UPDATE', () => {
  it('bumps updated_at automatically on timestamped tables', async () => {
    const tables = ['empresas', 'roles', 'usuarios', 'modulos', 'permisos']
    for (const table of tables) {
      const [rows] = await sequelize.query(`SHOW COLUMNS FROM ${table} WHERE Field = 'updated_at'`)
      expect(rows).toHaveLength(1)
      expect(rows[0].Extra.toLowerCase()).toContain('on update current_timestamp')
    }
  })
})
