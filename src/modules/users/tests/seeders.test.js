import { describe, expect, it } from '@jest/globals'
import sequelize from '../../../db/db.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'
import { Usuario } from '../../../models/usuarios.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC seeder', () => {
  it('seeds roles, permissions, and admin links without duplicating', async () => {
    const { up: upUsers } = await import('../../../db/seeders/20261208000000-users-rbac.mjs')
    const { up: upCatalogs } = await import('../../../db/seeders/20261209000000-catalogs.mjs')
    const { up: upSolicitudes } = await import('../../../db/seeders/20261209000003-solicitudes.mjs')
    const { up: upCotizaciones } =
      await import('../../../db/seeders/20261210000000-cotizaciones.mjs')
    const { up: upPresupuestos } =
      await import('../../../db/seeders/20261210000001-presupuestos.mjs')
    const { up: upOrdenes } = await import('../../../db/seeders/20261211000000-ordenes.mjs')
    const { up: upRecepciones } = await import('../../../db/seeders/20261211000001-recepciones.mjs')
    const context = sequelize.getQueryInterface()

    await upUsers({ context })
    await upCatalogs({ context })
    await upSolicitudes({ context })
    await upCotizaciones({ context })
    await upPresupuestos({ context })
    await upOrdenes({ context })
    await upRecepciones({ context })
    const firstRoles = await Rol.count()
    const firstPermisos = await Permiso.count()
    const admin = await Rol.findOne({ where: { nombre: 'admin' } })
    const adminLinks = await RolPermiso.count({ where: { rol_id: admin.id } })
    await upUsers({ context })

    // idempotencia: la segunda corrida no agrega roles, permisos ni vínculos
    expect(await Rol.count()).toBe(firstRoles)
    expect(await Permiso.count()).toBe(firstPermisos)
    expect(await RolPermiso.count({ where: { rol_id: admin.id } })).toBe(adminLinks)

    // el seeder sí vincula al admin sus3 permisos base
    const base = await Permiso.findAll({
      where: { nombre: ['usuarios:gestionar', 'roles:gestionar', 'permisos:gestionar'] }
    })
    expect(base).toHaveLength(3)
    expect(
      await RolPermiso.count({ where: { rol_id: admin.id, permiso_id: base.map((p) => p.id) } })
    ).toBe(3)
  })

  it('skips the admin user when SEED_ADMIN_PASSWORD is shorter than 8', async () => {
    const { up } = await import('../../../db/seeders/20261208000000-users-rbac.mjs')
    const context = sequelize.getQueryInterface()

    const prevUser = process.env.SEED_ADMIN_USER
    const prevPassword = process.env.SEED_ADMIN_PASSWORD
    process.env.SEED_ADMIN_USER = 'admin-short-pass-test'
    process.env.SEED_ADMIN_PASSWORD = 'short'

    try {
      await Usuario.destroy({ where: { usuario: 'admin-short-pass-test' } })
      await up({ context })
      expect(await Usuario.count({ where: { usuario: 'admin-short-pass-test' } })).toBe(0)
    } finally {
      if (prevUser === undefined) delete process.env.SEED_ADMIN_USER
      else process.env.SEED_ADMIN_USER = prevUser
      if (prevPassword === undefined) delete process.env.SEED_ADMIN_PASSWORD
      else process.env.SEED_ADMIN_PASSWORD = prevPassword
    }
  })
})
