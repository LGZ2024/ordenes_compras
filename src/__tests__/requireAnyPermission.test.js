import { describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../config/modelAssociations.js'
import { requireAnyPermission } from '../shared/middleware/requireAnyPermission.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'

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

describeDb('requireAnyPermission', () => {
  it('grants when the rol holds any of the listed permissions', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `any-perm-${suffix}` })
    const permiso = await Permiso.findOrCreate({ where: { nombre: 'productos:gestionar' } })
    await RolPermiso.create({ rol_id: rol.id, permiso_id: permiso[0].id })

    const req = { currentUser: { rol_id: rol.id } }
    let nextCalled = false
    await requireAnyPermission(['productos:gestionar', 'servicios:gestionar'])(
      req,
      response(),
      () => {
        nextCalled = true
      }
    )
    expect(nextCalled).toBe(true)
  })

  it('denies when the rol holds none of them', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `any-denied-${suffix}` })

    const res = response()
    await requireAnyPermission(['productos:gestionar', 'servicios:gestionar'])(
      { currentUser: { rol_id: rol.id } },
      res,
      () => {}
    )
    expect(res.statusCode).toBe(403)
  })

  it('returns 401 without currentUser', async () => {
    const res = response()
    await requireAnyPermission(['productos:gestionar'])({}, res, () => {})
    expect(res.statusCode).toBe(401)
  })
})
