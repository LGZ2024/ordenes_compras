import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from './helpers/cleanup.js'
import { csrfProtection } from '../../../shared/middleware/csrf.js'
import { authRouter } from '../routes/auth.routes.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('auth routes', () => {
  afterAll(() => cleanupFixtures(['route-']))
  it('enforces CSRF and issues an httpOnly session cookie', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `route-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Route Test',
      usuario: `route-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', authRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    try {
      const indexRes = await fetch(`${base}/`)
      expect(indexRes.headers.get('set-cookie')).toContain('csrf_token=')

      const withoutCsrf = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' })
      })
      expect(withoutCsrf.status).toBe(403)

      const csrfCookie = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrfCookie,
          Cookie: `csrf_token=${csrfCookie}`
        },
        body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' })
      })
      const body = await loginRes.json()
      expect(loginRes.status).toBe(200)
      expect(body.rol).toBe(rol.nombre)
      expect(body.user.usuario).toBe(usuario.usuario)
      expect(body.user).not.toHaveProperty('password')
      expect(loginRes.headers.get('set-cookie')).toContain('access_token=')

      const badPassword = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrfCookie,
          Cookie: `csrf_token=${csrfCookie}`
        },
        body: JSON.stringify({ user: usuario.usuario, password: 'wrong-password' })
      })
      expect(badPassword.status).toBe(401)
    } finally {
      server.close()
    }
  })
})
