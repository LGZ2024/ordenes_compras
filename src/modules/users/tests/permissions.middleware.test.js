import { afterAll, describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from './helpers/cleanup.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip
const response = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code
    return this
  },
  json(body) {
    this.body = body
    return this
  }
})

describeDb('permission middleware', () => {
  afterAll(() => cleanupFixtures(['mw-role-', 'perm-role-', 'stale-role-', 'mw-', 'perm-']))
  it('rejects inactive users and refreshes the role name', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `mw-role-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Middleware Test',
      usuario: `mw-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const req = { user: { id: usuario.id }, userRole: 'stale' }
    const res = response()
    let nextCalled = false
    await loadActiveUser(req, res, () => {
      nextCalled = true
    })
    expect(nextCalled).toBe(true)
    expect(req.currentUser.id).toBe(usuario.id)
    expect(req.userRole).toBe(rol.nombre)

    const deniedRes = response()
    await usuario.update({ activo: false })
    await loadActiveUser({ user: { id: usuario.id } }, deniedRes, () => {})
    expect(deniedRes.statusCode).toBe(403)
  })

  it('requires the active user and the permission', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `perm-role-${suffix}` })
    const [permiso] = await Permiso.findOrCreate({
      where: { nombre: 'usuarios:gestionar' },
      defaults: { descripcion: 'Gestionar usuarios' }
    })
    const usuario = await Usuario.create({
      nombre_completo: 'Permission Test',
      usuario: `perm-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const req = { currentUser: usuario }

    const missingRes = response()
    await requirePermission('usuarios:gestionar')(req, missingRes, () => {})
    expect(missingRes.statusCode).toBe(403)

    await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    let nextCalled = false
    await requirePermission('usuarios:gestionar')(req, response(), () => {
      nextCalled = true
    })
    expect(nextCalled).toBe(true)
  })

  it('returns 401 without an authenticated user', async () => {
    const res = response()
    await loadActiveUser({}, res, () => {})
    expect(res.statusCode).toBe(401)

    const permissionRes = response()
    await requirePermission('usuarios:gestionar')({}, permissionRes, () => {})
    expect(permissionRes.statusCode).toBe(401)
  })

  it('rejects a valid JWT after its role is deactivated', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `stale-role-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Stale Role Test',
      usuario: `stale-role-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const allowedRes = response()
    let allowed = false
    await loadActiveUser({ user: { id: usuario.id } }, allowedRes, () => {
      allowed = true
    })
    expect(allowed).toBe(true)

    await rol.update({ activo: false })
    const deniedRes = response()
    await loadActiveUser({ user: { id: usuario.id } }, deniedRes, () => {})
    expect(deniedRes.statusCode).toBe(403)
  })
})
