import { createRequire } from 'module'
import { describe, expect, it } from '@jest/globals'

const require = createRequire(import.meta.url)
const migration = require('../db/migrations/20261208000000-create-users-rbac.cjs')

const NINE_TABLES = [
  'empresas',
  'roles',
  'usuarios',
  'usuario_empresas',
  'modulos',
  'permisos',
  'acciones',
  'rol_permisos',
  'permiso_acciones'
]

const fakeQueryInterface = (existingTables = []) => {
  const calls = []
  return {
    calls,
    tableExists: async (name) => existingTables.includes(name),
    createTable: async (name) => calls.push(`create:${name}`),
    addIndex: async (table, _fields, options) => calls.push(`index:${table}:${options?.name}`),
    showIndex: async () => [{ name: 'uq_empresas_rfc' }],
    dropTable: async (name) => calls.push(`drop:${name}`)
  }
}

describe('users/RBAC migration guard', () => {
  it('creates all nine tables on an empty database', async () => {
    const qi = fakeQueryInterface()
    await migration.up(qi)
    expect(qi.calls.filter((call) => call.startsWith('create:'))).toHaveLength(9)
    expect(qi.calls).toContain('index:empresas:uq_empresas_rfc')
  })

  it('skips tables that already exist', async () => {
    const qi = fakeQueryInterface(NINE_TABLES)
    await migration.up(qi)
    expect(qi.calls).toEqual([])
  })
})
