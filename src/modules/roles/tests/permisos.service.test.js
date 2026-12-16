import { afterAll, describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from '../../users/tests/helpers/cleanup.js'
import {
  createPermiso,
  deletePermiso,
  getCatalogo,
  getPermiso,
  setPermisoAcciones
} from '../services/permisos.service.js'
import { Modulo } from '../../../models/modulos.js'
import { Accion } from '../../../models/acciones.js'
import { Rol } from '../../../models/roles.js'
import { RolPermiso } from '../../../models/rol_permisos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('permisos service', () => {
  afterAll(() =>
    cleanupFixtures([
      'mod-',
      'acc-',
      'modulo:accion',
      'bloqueado:asignado',
      'dup:perm',
      'rol-perm-'
    ])
  )
  it('creates permissions with actions and blocks deletion when assigned', async () => {
    setupAssociations()
    const suffix = Date.now()
    const modulo = await Modulo.create({ nombre: `mod-${suffix}` })
    const accion = await Accion.create({ nombre: `acc-${suffix}` })
    const permiso = await createPermiso({
      nombre: `modulo:accion${suffix}`,
      acciones: [{ modulo_id: modulo.id, accion_id: accion.id }]
    })

    expect((await getPermiso(permiso.id)).permisoAcciones).toHaveLength(1)

    await expect(
      setPermisoAcciones(permiso.id, [{ modulo_id: 999999, accion_id: accion.id }])
    ).rejects.toMatchObject({ statusCode: 400 })
    expect((await getPermiso(permiso.id)).permisoAcciones).toHaveLength(1)

    const catalogo = await getCatalogo()
    expect(catalogo.modulos.map((item) => item.id)).toContain(modulo.id)
    expect(catalogo.acciones.map((item) => item.id)).toContain(accion.id)

    await deletePermiso(permiso.id)
    await expect(getPermiso(permiso.id)).rejects.toMatchObject({ statusCode: 404 })
  })

  it('blocks deletion when the permission is assigned to a role', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `rol-perm-${suffix}` })
    const permiso = await createPermiso({ nombre: `bloqueado:asignado${suffix}` })
    await RolPermiso.create({ rol_id: rol.id, permiso_id: permiso.id })

    await expect(deletePermiso(permiso.id)).rejects.toMatchObject({ statusCode: 409 })
    expect(await getPermiso(permiso.id)).toBeDefined()
  })

  it('returns 409 for duplicate permission names', async () => {
    setupAssociations()
    const suffix = Date.now()
    await createPermiso({ nombre: `dup:perm${suffix}` })
    await expect(createPermiso({ nombre: `dup:perm${suffix}` })).rejects.toMatchObject({
      statusCode: 409
    })
  })
})
