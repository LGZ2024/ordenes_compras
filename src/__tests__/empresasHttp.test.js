import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { empresasRouter } from '../modules/users/routes/empresas.routes.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { RegimenFiscal } from '../models/regimenes_fiscales.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('empresas HTTP', () => {
  afterAll(() => cleanupFixtures(['EmpMod ', 'empmod-']))

  it('CRUD con régimen fiscal, RFC duplicado 409 y bloqueo de desactivación con usuarios', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `empmod-rol-${suffix}` })
    for (const nombre of ['empresas:gestionar', 'usuarios:gestionar']) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const admin = await Usuario.create({
      nombre_completo: 'EmpMod Admin',
      usuario: `empmod-admin-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/empresas', empresasRouter)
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
      const headers = {
        Cookie: `csrf_token=${csrf}; access_token=${token}`,
        'x-csrf-token': csrf,
        'Content-Type': 'application/json'
      }

      const regimen601 = await RegimenFiscal.findOne({
        where: { codigo: '601', tipo_persona: 'moral' }
      })
      expect(regimen601).toBeTruthy()

      const creada = await fetch(`${base}/api/empresas`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          nombre: `EmpMod ${suffix}`,
          razon_social: `EmpMod SA de CV ${suffix}`,
          rfc: 'EEE120101AA1',
          regimen_fiscal_id: regimen601.id
        })
      })
      expect(creada.status).toBe(201)
      const empresa = (await creada.json()).data
      expect(empresa.regimenFiscal.codigo).toBe('601')
      expect(Number(empresa.regimen_fiscal_id)).toBe(regimen601.id)

      const duplicada = await fetch(`${base}/api/empresas`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ nombre: `EmpMod Dup ${suffix}`, rfc: 'EEE120101AA1' })
      })
      expect(duplicada.status).toBe(409)

      const listada = await (await fetch(`${base}/api/empresas/todas`, { headers })).json()
      expect(listada.data.some((row) => row.id === empresa.id)).toBe(true)

      const patch = await fetch(`${base}/api/empresas/${empresa.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ nombre: `EmpMod Edit ${suffix}` })
      })
      expect(patch.status).toBe(200)
      expect((await patch.json()).data.nombre).toBe(`Empmod Edit ${suffix}`)

      await UsuarioEmpresa.create({ usuario_id: admin.id, empresa_id: empresa.id })
      const delBloqueado = await fetch(`${base}/api/empresas/${empresa.id}`, {
        method: 'DELETE',
        headers
      })
      expect(delBloqueado.status).toBe(409)
      await UsuarioEmpresa.destroy({ where: { usuario_id: admin.id, empresa_id: empresa.id } })
      const delOk = await fetch(`${base}/api/empresas/${empresa.id}`, {
        method: 'DELETE',
        headers
      })
      expect(delOk.status).toBe(200)
      const trasDel = await Empresa.findByPk(empresa.id)
      expect(trasDel.activo).toBe(false)
    } finally {
      server.close()
    }
  })
})
