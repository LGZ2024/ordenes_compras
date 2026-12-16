import { afterAll, describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from '../../users/tests/helpers/cleanup.js'
import {
  createRol,
  deactivateRol,
  getRol,
  listRoles,
  setRolPermisos
} from '../services/roles.service.js'
import { Permiso } from '../../../models/permisos.js'
import { Usuario } from '../../../models/usuarios.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('roles service', () => {
  afterAll(() => cleanupFixtures(['rol-', 'dup-rol-', 'rlist-', 'role-user-', 'roles:test-']))
  it('creates roles, syncs permissions, and blocks deactivation with users', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await createRol({ nombre: `rol-${suffix}`, descripcion: 'Test' })
    const permiso = await Permiso.create({ nombre: `roles:test-${suffix}` })

    await setRolPermisos(rol.id, [permiso.id])
    const loaded = await getRol(rol.id)
    expect(loaded.permisos.map((item) => item.id)).toEqual([permiso.id])

    await expect(setRolPermisos(rol.id, [999999])).rejects.toMatchObject({ statusCode: 400 })
    expect((await getRol(rol.id)).permisos).toHaveLength(1)

    await Usuario.create({
      nombre_completo: 'Role User',
      usuario: `role-user-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await expect(deactivateRol(rol.id)).rejects.toMatchObject({ statusCode: 409 })
  })

  it('returns 409 for duplicate role names', async () => {
    setupAssociations()
    const suffix = Date.now()
    await createRol({ nombre: `dup-rol-${suffix}` })
    await expect(createRol({ nombre: `dup-rol-${suffix}` })).rejects.toMatchObject({
      statusCode: 409
    })
  })

  it("interprets activo='1'/'0' as boolean filters", async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await createRol({ nombre: `rlist-${suffix}` })

    expect((await listRoles({ search: `rlist-${suffix}`, activo: '1' })).count).toBe(1)

    await deactivateRol(rol.id)
    expect((await listRoles({ search: `rlist-${suffix}`, activo: '1' })).count).toBe(0)
    expect((await listRoles({ search: `rlist-${suffix}`, activo: '0' })).count).toBe(1)
  })
})
