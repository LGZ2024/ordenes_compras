import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from './helpers/cleanup.js'
import { csrfProtection } from '../../../shared/middleware/csrf.js'
import { usuariosModuleRouter } from '../routes/index.js'
import { empresasRouter } from '../routes/empresas.routes.js'
import { rolesRouter } from '../../roles/routes/roles.routes.js'
import { permisosRouter } from '../../roles/routes/permisos.routes.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'
import { Usuario } from '../../../models/usuarios.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('users module HTTP', () => {
  afterAll(() => cleanupFixtures(['admin-http-', 'limited-']))
  it('mounts every router and enforces permissions', async () => {
    setupAssociations()
    const suffix = Date.now()

    const [adminRol] = await Rol.findOrCreate({
      where: { nombre: `admin-http-${suffix}` },
      defaults: { descripcion: 'Admin HTTP' }
    })
    const permisos = []
    for (const nombre of ['usuarios:gestionar', 'roles:gestionar', 'permisos:gestionar']) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      permisos.push(permiso)
      await RolPermiso.findOrCreate({ where: { rol_id: adminRol.id, permiso_id: permiso.id } })
    }

    const admin = await Usuario.create({
      nombre_completo: 'Admin HTTP',
      usuario: `admin-http-${suffix}`,
      password: 'Secret123!',
      rol_id: adminRol.id
    })

    const limitedRol = await Rol.create({ nombre: `limited-${suffix}` })
    const limitedUser = await Usuario.create({
      nombre_completo: 'Limited HTTP',
      usuario: `limited-${suffix}`,
      password: 'Secret123!',
      rol_id: limitedRol.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/empresas', empresasRouter)
    app.use('/api/roles', rolesRouter)
    app.use('/api/permisos', permisosRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    try {
      const indexRes = await fetch(`${base}/`)
      const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const authHeaders = {
        'Content-Type': 'application/json',
        'x-csrf-token': csrf,
        Cookie: `csrf_token=${csrf}`
      }

      const anonymous = await fetch(`${base}/api/usuarios`)
      expect(anonymous.status).toBe(403)

      const noCsrf = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: admin.usuario, password: 'Secret123!' })
      })
      expect(noCsrf.status).toBe(403)

      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ user: admin.usuario, password: 'Secret123!' })
      })
      expect(loginRes.status).toBe(200)
      const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
      expect(token).toBeTruthy()

      const sessionHeaders = { Cookie: `csrf_token=${csrf}; access_token=${token}` }

      const usuarios = await fetch(`${base}/api/usuarios`, { headers: sessionHeaders })
      expect(usuarios.status).toBe(200)
      for (const row of (await usuarios.json()).data) {
        expect(row).not.toHaveProperty('password')
      }

      // CSRF también en mutaciones que no son login (M8)
      const noCsrfMutation = await fetch(`${base}/api/usuarios/${admin.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `csrf_token=${csrf}; access_token=${token}`
        },
        body: JSON.stringify({ nombre_completo: 'Sin CSRF' })
      })
      expect(noCsrfMutation.status).toBe(403)

      const roles = await fetch(`${base}/api/roles`, { headers: sessionHeaders })
      expect(roles.status).toBe(200)

      const permisosRes = await fetch(`${base}/api/permisos`, { headers: sessionHeaders })
      expect(permisosRes.status).toBe(200)

      const empresas = await fetch(`${base}/api/empresas`, { headers: sessionHeaders })
      expect(empresas.status).toBe(200)

      const meRes = await fetch(`${base}/api/usuarios/me`, { headers: sessionHeaders })
      expect(meRes.status).toBe(200)
      const meBody = await meRes.json()
      expect(meBody.data.permisos).toEqual(
        expect.arrayContaining(['usuarios:gestionar', 'roles:gestionar', 'permisos:gestionar'])
      )
      expect(meBody.data).not.toHaveProperty('password')

      const rolesOpciones = await fetch(`${base}/api/roles/opciones`, { headers: sessionHeaders })
      expect(rolesOpciones.status).toBe(200)
      const rolesData = (await rolesOpciones.json()).data
      expect(rolesData.length).toBeGreaterThan(0)
      expect(Object.keys(rolesData[0]).sort()).toEqual(['activo', 'id', 'nombre'])

      const permisosOpciones = await fetch(`${base}/api/permisos/opciones`, {
        headers: sessionHeaders
      })
      expect(permisosOpciones.status).toBe(200)
      const permisosData = (await permisosOpciones.json()).data
      expect(permisosData.length).toBeGreaterThan(0)
      expect(Object.keys(permisosData[0]).sort()).toEqual(['id', 'nombre'])

      const limitedLogin = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ user: limitedUser.usuario, password: 'Secret123!' })
      })
      const limitedToken = cookiePair(limitedLogin.headers.get('set-cookie'), 'access_token')
      const limitedRes = await fetch(`${base}/api/usuarios`, {
        headers: { Cookie: `csrf_token=${csrf}; access_token=${limitedToken}` }
      })
      expect(limitedRes.status).toBe(403)

      const limitedMe = await fetch(`${base}/api/usuarios/me`, {
        headers: { Cookie: `csrf_token=${csrf}; access_token=${limitedToken}` }
      })
      expect(limitedMe.status).toBe(200)
      expect((await limitedMe.json()).data.permisos).toEqual([])

      const limitedSession = { Cookie: `csrf_token=${csrf}; access_token=${limitedToken}` }
      expect((await fetch(`${base}/api/roles/opciones`, { headers: limitedSession })).status).toBe(
        403
      )
      expect(
        (await fetch(`${base}/api/permisos/opciones`, { headers: limitedSession })).status
      ).toBe(403)

      // reset de contraseña por admin: reactiva, vieja no entra, nueva sí
      await limitedUser.update({ activo: false })
      const resetRes = await fetch(`${base}/api/usuarios/${limitedUser.id}/password`, {
        method: 'PUT',
        headers: { ...sessionHeaders, 'Content-Type': 'application/json', 'x-csrf-token': csrf },
        body: JSON.stringify({ password: 'NuevaClave123' })
      })
      expect(resetRes.status).toBe(200)
      const loginVieja = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ user: limitedUser.usuario, password: 'Secret123!' })
      })
      expect(loginVieja.status).toBe(401)
      const loginNueva = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ user: limitedUser.usuario, password: 'NuevaClave123' })
      })
      expect(loginNueva.status).toBe(200)
      const resetDenegado = await fetch(`${base}/api/usuarios/${admin.id}/password`, {
        method: 'PUT',
        headers: { ...limitedSession, 'Content-Type': 'application/json', 'x-csrf-token': csrf },
        body: JSON.stringify({ password: 'OtraClave123' })
      })
      // El reset previo incrementó token_version: el token viejo del limitado ya no es válido (401)
      expect(resetDenegado.status).toBe(401)
      const resetInexistente = await fetch(`${base}/api/usuarios/999999999/password`, {
        method: 'PUT',
        headers: { ...sessionHeaders, 'Content-Type': 'application/json', 'x-csrf-token': csrf },
        body: JSON.stringify({ password: 'OtraClave123' })
      })
      expect(resetInexistente.status).toBe(404)

      await admin.update({ activo: false })
      const staleRes = await fetch(`${base}/api/usuarios`, { headers: sessionHeaders })
      expect(staleRes.status).toBe(403)
    } finally {
      server.close()
    }
  })
})
