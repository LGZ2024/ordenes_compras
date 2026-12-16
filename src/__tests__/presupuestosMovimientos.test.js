import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { crearFixtureFacturas } from '../modules/compras/tests/helpers/facturasFixture.js'
import { presupuestosRouter } from '../modules/compras/routes/presupuestos.routes.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { CentroCosto } from '../models/centros_costos.js'
import { MovimientoPresupuesto } from '../models/movimientos_presupuesto.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('presupuestos movimientos HTTP', () => {
  let fixture
  let admin
  let base
  let server

  beforeAll(async () => {
    fixture = await crearFixtureFacturas({ montoPresupuesto: 50000 })
    admin = fixture.usuarioAdmin
    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/presupuestos', presupuestosRouter)
    app.use(errorHandler)
    server = app.listen(0)
    base = `http://127.0.0.1:${server.address().port}`
  })

  afterAll(async () => {
    if (fixture) await fixture.cleanup()
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
  })

  const login = async (usuario) => {
    const indexRes = await fetch(`${base}/`, { credentials: 'include' })
    const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
    const loginRes = await fetch(`${base}/api/usuarios/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrf,
        Cookie: `csrf_token=${csrf}`
      },
      body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' }),
      credentials: 'include'
    })
    expect(loginRes.status).toBe(200)
    const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
    return {
      Cookie: `csrf_token=${csrf}; access_token=${token}`,
      'x-csrf-token': csrf
    }
  }

  const req = async (method, path, headers, body) => {
    const res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include'
    })
    return { status: res.status, body: await res.json() }
  }

  it('debe devolver los movimientos de un presupuesto existente', async () => {
    const centroAlterno = await CentroCosto.create({
      empresa_id: fixture.empresa.id,
      clave: `fac-mov-${fixture.suffix.slice(-10)}`,
      nombre: `fac-centro movimientos ${fixture.suffix}`
    })
    const presupuestoAlterno = await PresupuestoCentroCosto.create({
      empresa_id: fixture.empresa.id,
      centro_costo_id: centroAlterno.id,
      anio: 2026,
      mes: 11,
      monto_asignado: 10000
    })
    await MovimientoPresupuesto.create({
      presupuesto_id: presupuestoAlterno.id,
      tipo: 'reservado',
      entidad: 'solicitud',
      entidad_id: fixture.solicitud.id,
      monto: 100,
      usuario_id: admin.id,
      comentario: 'Movimiento de otro presupuesto'
    })

    const adminHeaders = await login(admin)
    const res = await req(
      'GET',
      `/api/presupuestos/${fixture.presupuesto.id}/movimientos`,
      adminHeaders
    )
    expect(res.status).toBe(200)
    const movimientos = res.body.data.data || res.body.data
    expect(Array.isArray(movimientos)).toBe(true)
    expect(movimientos.length).toBeGreaterThan(0)
    expect(
      movimientos.every((movimiento) => movimiento.presupuesto_id === fixture.presupuesto.id)
    ).toBe(true)
    expect(movimientos[0]).toHaveProperty('created_at')
    expect(movimientos[0].usuario).toEqual(
      expect.objectContaining({ nombre_completo: admin.nombre_completo })
    )
  })

  it('la endpoint de movimientos responde correctamente', async () => {
    const adminHeaders = await login(admin)
    const res = await req(
      'GET',
      `/api/presupuestos/${fixture.presupuesto.id}/movimientos`,
      adminHeaders
    )
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('data')
  })

  it('no permite consultar movimientos de una empresa no asignada', async () => {
    const centroAjeno = await CentroCosto.create({
      empresa_id: fixture.empresaB.id,
      clave: `fac-ajeno-${fixture.suffix.slice(-8)}`,
      nombre: `fac-centro ajeno ${fixture.suffix}`
    })
    const presupuestoAjeno = await PresupuestoCentroCosto.create({
      empresa_id: fixture.empresaB.id,
      centro_costo_id: centroAjeno.id,
      anio: 2026,
      mes: 11,
      monto_asignado: 10000
    })
    const adminHeaders = await login(admin)
    const res = await req(
      'GET',
      `/api/presupuestos/${presupuestoAjeno.id}/movimientos`,
      adminHeaders
    )
    expect(res.status).toBe(403)
  })

  it('la endpoint de presupuesto no existente no lanza error', async () => {
    const adminHeaders = await login(admin)
    const res = await req('GET', '/api/presupuestos/999999/movimientos', adminHeaders)
    expect(res.status).toBe(404)
  })
})
