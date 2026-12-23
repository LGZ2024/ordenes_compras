import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { metodosPagoRouter } from '../modules/catalogs/routes/metodosPago.routes.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { MetodoPagoClaveSat } from '../models/metodos_pago_claves_sat.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('métodos de pago con claves SAT', () => {
  const creados = []

  afterAll(async () => {
    try {
      if (creados.length) {
        await MetodoPagoClaveSat.destroy({ where: { metodo_pago_id: creados } })
        await MetodoPago.destroy({ where: { id: creados } })
      }
    } finally {
      await cleanupFixtures(['mp-'])
    }
  })

  it('CRUD conserva y reemplaza claves_sat validadas contra c_FormaPago', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `mp-rol-${suffix}` })
    for (const nombre of ['metodos_pago:gestionar', 'ordenes:gestionar']) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const admin = await Usuario.create({
      nombre_completo: 'mp-admin',
      usuario: `mp-admin-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/metodos-pago', metodosPagoRouter)
    app.use(errorHandler)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    try {
      const indexRes = await fetch(`${base}/`)
      const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}`
        },
        body: JSON.stringify({ user: admin.usuario, password: 'Secret123!' })
      })
      expect(loginRes.status).toBe(200)
      const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
      const S = {
        Cookie: `csrf_token=${csrf}; access_token=${token}`,
        'x-csrf-token': csrf,
        'Content-Type': 'application/json'
      }
      const post = (path, body) =>
        fetch(`${base}${path}`, { method: 'POST', headers: S, body: JSON.stringify(body) })
      const patch = (path, body) =>
        fetch(`${base}${path}`, { method: 'PATCH', headers: S, body: JSON.stringify(body) })

      // clave SAT inexistente (07 no está en c_FormaPago) -> 400
      const invalida = await post('/api/metodos-pago', {
        nombre: `Método Clave Mala ${suffix}`,
        claves_sat: ['07']
      })
      expect(invalida.status).toBe(400)

      // alta con claves -> 201 y claves_sat en la respuesta
      const alta = await post('/api/metodos-pago', {
        nombre: `Método Prueba ${suffix}`,
        claves_sat: ['03', '28']
      })
      expect(alta.status).toBe(201)
      const creado = (await alta.json()).data
      creados.push(creado.id)
      expect(creado.claves_sat).toHaveLength(2)
      expect(creado.claves_sat).toEqual(expect.arrayContaining(['03', '28']))

      // detalle y opciones exponen las claves
      const detalle = await (
        await fetch(`${base}/api/metodos-pago/${creado.id}`, { headers: S })
      ).json()
      expect(detalle.data.claves_sat).toEqual(expect.arrayContaining(['03', '28']))
      const opciones = await (
        await fetch(`${base}/api/metodos-pago/opciones`, { headers: S })
      ).json()
      const opcion = opciones.data.find((m) => m.id === creado.id)
      expect(opcion.claves_sat).toEqual(expect.arrayContaining(['03', '28']))

      // PATCH sin claves_sat conserva; con claves_sat reemplaza
      const conserva = await patch(`/api/metodos-pago/${creado.id}`, { activo: false })
      expect(conserva.status).toBe(200)
      expect((await conserva.json()).data.claves_sat).toHaveLength(2)
      const reemplaza = await patch(`/api/metodos-pago/${creado.id}`, { claves_sat: ['01'] })
      expect(reemplaza.status).toBe(200)
      const trasReemplazo = (await reemplaza.json()).data
      expect(trasReemplazo.claves_sat).toEqual(['01'])
      const filas = await MetodoPagoClaveSat.findAll({ where: { metodo_pago_id: creado.id } })
      expect(filas.map((f) => f.clave_sat)).toEqual(['01'])
    } finally {
      server.closeIdleConnections?.()
      await new Promise((resolve) => server.close(resolve))
    }
  })
})
