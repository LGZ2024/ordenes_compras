import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import fileUpload from 'express-fileupload'
import { join } from 'node:path'
import { paths } from '../config/paths.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { monedasRouter } from '../modules/catalogs/routes/monedas.routes.js'
import { unidadesRouter } from '../modules/catalogs/routes/unidades.routes.js'
import { condicionesRouter } from '../modules/catalogs/routes/condiciones.routes.js'
import { proveedoresRouter } from '../modules/catalogs/routes/proveedores.routes.js'
import { regimenesFiscalesRouter } from '../modules/catalogs/routes/regimenesFiscales.routes.js'
import { temporadasRouter } from '../modules/catalogs/routes/temporadas.routes.js'
import { productosRouter } from '../modules/catalogs/routes/productos.routes.js'
import { serviciosRouter } from '../modules/catalogs/routes/servicios.routes.js'
import { almacenesRouter } from '../modules/catalogs/routes/almacenes.routes.js'
import { centrosRouter } from '../modules/catalogs/routes/centros.routes.js'
import { empresasOpcionesRouter } from '../modules/catalogs/routes/empresas.opciones.routes.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Proveedor } from '../models/proveedores.js'
import { Moneda } from '../models/monedas.js'
import { Producto } from '../models/productos.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { Almacen } from '../models/almacenes.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Servicio } from '../models/servicios.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const ALL_PERMS = [
  'usuarios:gestionar',
  'roles:gestionar',
  'permisos:gestionar',
  'proveedores:gestionar',
  'productos:gestionar',
  'servicios:gestionar',
  'unidades_medida:gestionar',
  'almacenes:gestionar',
  'centros_costos:gestionar',
  'condiciones_pago:gestionar',
  'monedas:gestionar',
  'regimenes:gestionar'
]

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('global catalogs HTTP', () => {
  afterAll(() =>
    cleanupFixtures([
      'cat-admin-',
      'cat-limited-',
      'cat-produser-',
      'cat-e2e-',
      'cat-ops-',
      'Cat E2E ',
      'Producto E2E ',
      'Prov E2E ',
      'Prod Nulls ',
      'Serv Nulls ',
      'XTS',
      'UT',
      'QWZ',
      'Alm E2E ',
      'Centro E2E ',
      'Serv E2E ',
      'CotOps '
    ])
  )

  it('enforces permissions and handles conflicts on global catalogs', async () => {
    setupAssociations()
    const suffix = Date.now()

    const makeUser = async (prefix, permisos) => {
      const rol = await Rol.create({ nombre: `${prefix}-rol-${suffix}` })
      for (const nombre of permisos) {
        const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
        await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
      }
      return Usuario.create({
        nombre_completo: prefix,
        usuario: `${prefix}-${suffix}`,
        password: 'Secret123!',
        rol_id: rol.id
      })
    }

    const admin = await makeUser('cat-admin', ALL_PERMS)
    const limited = await makeUser('cat-limited', [])
    const prodUser = await makeUser('cat-produser', ['productos:gestionar'])

    const empresaFix = await Empresa.create({ nombre: `Cat E2E G ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: admin.id, empresa_id: empresaFix.id })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(fileUpload({ useTempFiles: true, tempFileDir: join(paths.root, 'tmp') }))
    app.use(csrfProtection)
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/monedas', monedasRouter)
    app.use('/api/unidades-medida', unidadesRouter)
    app.use('/api/condiciones-pago', condicionesRouter)
    app.use('/api/proveedores', proveedoresRouter)
    app.use('/api/regimenes-fiscales', regimenesFiscalesRouter)
    app.use('/api/temporadas', temporadasRouter)
    app.use('/api/empresas', empresasOpcionesRouter)
    app.use('/api/productos', productosRouter)
    app.use('/api/servicios', serviciosRouter)
    app.use(errorHandler)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    const login = async (usuario) => {
      const indexRes = await fetch(`${base}/`)
      const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}`
        },
        body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' })
      })
      expect(loginRes.status).toBe(200)
      const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
      return {
        csrf,
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}; access_token=${token}`
        }
      }
    }

    try {
      const adminS = await login(admin)
      const limitedS = await login(limited)
      const prodS = await login(prodUser)

      // Permission matrix
      expect((await fetch(`${base}/api/monedas`, { headers: limitedS.headers })).status).toBe(403)
      expect(
        (await fetch(`${base}/api/unidades-medida`, { headers: limitedS.headers })).status
      ).toBe(403)
      expect(
        (await fetch(`${base}/api/condiciones-pago`, { headers: limitedS.headers })).status
      ).toBe(403)
      expect((await fetch(`${base}/api/monedas`, { headers: adminS.headers })).status).toBe(200)
      expect((await fetch(`${base}/api/unidades-medida`, { headers: adminS.headers })).status).toBe(
        200
      )
      expect(
        (await fetch(`${base}/api/condiciones-pago`, { headers: adminS.headers })).status
      ).toBe(200)

      // Unique conflicts -> 409
      const dupUnidad = await fetch(`${base}/api/unidades-medida`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ codigo: `UT${suffix}`, nombre: `Unidad ${suffix}` })
      })
      expect(dupUnidad.status).toBe(201)
      const dupAgain = await fetch(`${base}/api/unidades-medida`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ codigo: `UT${suffix}`, nombre: `Unidad2 ${suffix}` })
      })
      expect(dupAgain.status).toBe(409)

      // /opciones any-of semantics
      const unidadesOps = await fetch(`${base}/api/unidades-medida/opciones`, {
        headers: prodS.headers
      })
      expect(unidadesOps.status).toBe(200)
      const monedasOps = await fetch(`${base}/api/monedas/opciones`, { headers: prodS.headers })
      expect(monedasOps.status).toBe(200)
      const condOpsAsProd = await fetch(`${base}/api/condiciones-pago/opciones`, {
        headers: prodS.headers
      })
      expect(condOpsAsProd.status).toBe(403)
      const condOpsAsAdmin = await fetch(`${base}/api/condiciones-pago/opciones`, {
        headers: adminS.headers
      })
      expect(condOpsAsAdmin.status).toBe(200)

      // opciones payload shape
      const unidadesData = (await unidadesOps.json()).data
      expect(unidadesData.length).toBeGreaterThanOrEqual(8)
      expect(Object.keys(unidadesData[0]).sort()).toEqual([
        'codigo',
        'id',
        'nombre',
        'permite_decimales'
      ])
      const monedasData = (await monedasOps.json()).data
      expect(monedasData.length).toBeGreaterThanOrEqual(1)
      expect(monedasData.some((m) => m.codigo === 'MXN')).toBe(true)
      expect(monedasData[0]).toHaveProperty('decimales')
      expect(
        monedasData.filter((m) => m.codigo !== 'MXN').every((m) => m.tipo_cambio_mxn != null)
      ).toBe(true)

      // proveedores (global): permission + unique rfc
      expect((await fetch(`${base}/api/proveedores`, { headers: limitedS.headers })).status).toBe(
        403
      )
      const prov = await fetch(`${base}/api/proveedores`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          razon_social: `Prov E2E ${suffix}`,
          rfc: `ABC${String(suffix).slice(-6)}X1A`
        })
      })
      expect(prov.status).toBe(201)
      // M14: audit columns creadas por el actor
      const provRow = await Proveedor.findOne({ where: { razon_social: `Prov E2E ${suffix}` } })
      expect(Number(provRow.created_by)).toBe(admin.id)
      const provPatch = await fetch(`${base}/api/proveedores/${provRow.id}`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ razon_social: `Prov E2E Edit ${suffix}` })
      })
      expect(provPatch.status).toBe(200)
      const provRow2 = await Proveedor.findByPk(provRow.id)
      expect(Number(provRow2.updated_by)).toBe(admin.id)
      const regimenesOps = await (
        await fetch(`${base}/api/regimenes-fiscales/opciones`, { headers: adminS.headers })
      ).json()
      const regimen601 = regimenesOps.data.find(
        (r) => r.codigo === '601' && r.tipo_persona === 'moral'
      )
      expect(regimen601).toBeTruthy()
      const provRegimen = await fetch(`${base}/api/proveedores/${provRow.id}`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ regimen_fiscal_id: regimen601.id })
      })
      expect(provRegimen.status).toBe(200)
      expect(Number((await Proveedor.findByPk(provRow.id)).regimen_fiscal_id)).toBe(regimen601.id)
      const regimenNuevo = await fetch(`${base}/api/regimenes-fiscales`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          codigo: '998',
          nombre: `cat-e2e-regimen-${suffix}`,
          tipo_persona: 'fisica'
        })
      })
      expect(regimenNuevo.status).toBe(201)
      const regimenDup = await fetch(`${base}/api/regimenes-fiscales`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          codigo: '998',
          nombre: `cat-e2e-regimen-dup-${suffix}`,
          tipo_persona: 'fisica'
        })
      })
      expect(regimenDup.status).toBe(409)
      const formAnexo = new FormData()
      formAnexo.append(
        'archivo',
        new Blob([Buffer.from('%PDF-1.4 carta-regimen')], { type: 'application/pdf' }),
        'carta-regimen.pdf'
      )
      const anexoHeaders = { ...adminS.headers }
      delete anexoHeaders['Content-Type']
      const provAnexo = await fetch(`${base}/api/proveedores/${provRow.id}/anexo`, {
        method: 'POST',
        headers: anexoHeaders,
        body: formAnexo
      })
      expect(provAnexo.status).toBe(200)
      expect((await provAnexo.json()).data.anexo_nombre).toBe('carta-regimen.pdf')
      const provAnexoGet = await fetch(`${base}/api/proveedores/${provRow.id}/anexo/descargar`, {
        headers: adminS.headers
      })
      expect(provAnexoGet.status).toBe(200)
      expect(provAnexoGet.headers.get('content-type')).toContain('application/pdf')
      const provAnexoDel = await fetch(`${base}/api/proveedores/${provRow.id}/anexo`, {
        method: 'DELETE',
        headers: adminS.headers
      })
      expect(provAnexoDel.status).toBe(200)
      expect((await provAnexoDel.json()).data.anexo_nombre).toBeNull()
      const provDup = await fetch(`${base}/api/proveedores`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          razon_social: `Prov Dup ${suffix}`,
          rfc: `ABC${String(suffix).slice(-6)}X1A`
        })
      })
      expect(provDup.status).toBe(409)
      expect((await fetch(`${base}/api/proveedores`, { headers: adminS.headers })).status).toBe(200)

      // UI sends null for blank optional fields — schemas must accept it
      const prodNulls = await fetch(`${base}/api/productos`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: (
            await (await fetch(`${base}/api/empresas/opciones`, { headers: adminS.headers })).json()
          ).data[0].id,
          nombre: `Prod Nulls ${suffix}`,
          sku: null,
          descripcion: null,
          unidad_medida_id: 1,
          precio_referencia: null,
          moneda: 'MXN',
          clasificacion: 'P'
        })
      })
      expect(prodNulls.status).toBe(201)
      expect((await prodNulls.json()).data).not.toHaveProperty('precio_referencia')

      const codigoMonedaPrueba = `X${String(suffix)
        .slice(-2)
        .split('')
        .map((d) => String.fromCharCode(65 + Number(d)))
        .join('')}`
      await Moneda.destroy({ where: { codigo: codigoMonedaPrueba } })
      const monedaNoSimbolo = await fetch(`${base}/api/monedas`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          codigo: codigoMonedaPrueba,
          nombre: `Moneda ${suffix}`,
          simbolo: null,
          tipo_cambio_mxn: 3.5
        })
      })
      expect(monedaNoSimbolo.status).toBe(201)
      await Moneda.destroy({ where: { codigo: codigoMonedaPrueba } })

      const servicioNulls = await fetch(`${base}/api/servicios`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: (
            await (await fetch(`${base}/api/empresas/opciones`, { headers: adminS.headers })).json()
          ).data[0].id,
          nombre: `Serv Nulls ${suffix}`,
          codigo: null,
          descripcion: null,
          unidad_medida_id: null,
          precio_referencia: null,
          moneda: 'MXN'
        })
      })
      expect(servicioNulls.status).toBe(201)
      expect((await servicioNulls.json()).data).not.toHaveProperty('precio_referencia')

      // Important#1: list must include unidad_medida for productos
      const listProd = await (
        await fetch(`${base}/api/productos?search=${encodeURIComponent(`Prod Nulls ${suffix}`)}`, {
          headers: adminS.headers
        })
      ).json()
      expect(listProd.data[0].unidadMedida).toBeTruthy()
      expect(listProd.data[0].unidadMedida.nombre).toBeTruthy()

      // Important#2: Zod validation errors must expose field details (Zod4 uses .issues)
      const invalid = await fetch(`${base}/api/unidades-medida`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ codigo: `IV${suffix}` })
      })
      expect(invalid.status).toBe(400)
      const invalidBody = await invalid.json()
      expect(invalidBody.error).toBe('VALIDATION_ERROR')
      expect(Array.isArray(invalidBody.details)).toBe(true)
      expect(invalidBody.details.length).toBeGreaterThan(0)
      expect(invalidBody.details[0].field).toBe('nombre')

      // minor#6: PATCH cannot change a referenced PK — explicit 400, no silent no-op
      const monedaEdit = await fetch(`${base}/api/monedas/MXN`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ codigo: 'ZZZ', nombre: 'Peso mexicano' })
      })
      expect(monedaEdit.status).toBe(400)
      expect(
        (await (await fetch(`${base}/api/monedas/MXN`, { headers: adminS.headers })).json()).data
          .codigo
      ).toBe('MXN')

      const unidadEdit = await fetch(`${base}/api/unidades-medida/1`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ codigo: 'ZZZ' })
      })
      expect(unidadEdit.status).toBe(400)

      // Catálogo global: el filtro empresa_id ya no aplica (se ignora, lista completa)
      const badEmpresa = await fetch(`${base}/api/productos?empresa_id=abc`, {
        headers: adminS.headers
      })
      expect(badEmpresa.status).toBe(200)

      // M12: /opciones excluye inactivos (monedas, condiciones, unidades)
      const monedaNueva = await fetch(`${base}/api/monedas`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          codigo: 'QWZ',
          nombre: `Moneda Inactiva ${suffix}`,
          tipo_cambio_mxn: 2.5
        })
      })
      expect(monedaNueva.status).toBe(201)
      const monOff = await fetch(`${base}/api/monedas/QWZ`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ activo: false })
      })
      expect(monOff.status).toBe(200)
      const opsMon = await (
        await fetch(`${base}/api/monedas/opciones`, { headers: adminS.headers })
      ).json()
      expect(opsMon.data.some((m) => m.codigo === 'QWZ')).toBe(false)

      const condNueva = await fetch(`${base}/api/condiciones-pago`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ nombre: `Cond Inactiva ${suffix}`, dias_credito: 0 })
      })
      expect(condNueva.status).toBe(201)
      const condId = (await condNueva.json()).data.id
      const condOff = await fetch(`${base}/api/condiciones-pago/${condId}`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ activo: false })
      })
      expect(condOff.status).toBe(200)
      const opsCond = await (
        await fetch(`${base}/api/condiciones-pago/opciones`, { headers: adminS.headers })
      ).json()
      expect(opsCond.data.some((c) => c.id === condId)).toBe(false)

      const uniNueva = await fetch(`${base}/api/unidades-medida`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          codigo: `QI${suffix % 10000}`,
          nombre: `Unidad Inactiva ${suffix}`,
          permite_decimales: false
        })
      })
      expect(uniNueva.status).toBe(201)
      const uniNuevaData = (await uniNueva.json()).data
      expect(uniNuevaData.permite_decimales).toBe(false)
      const uniId = uniNuevaData.id
      const uniOff = await fetch(`${base}/api/unidades-medida/${uniId}`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ activo: false })
      })
      expect(uniOff.status).toBe(200)
      const opsUni = await (
        await fetch(`${base}/api/unidades-medida/opciones`, { headers: adminS.headers })
      ).json()
      expect(opsUni.data.some((u) => u.id === uniId)).toBe(false)

      // M16/I8: FK inválida ->400 vía errorHandler (antes default500)
      const badFk = await fetch(`${base}/api/productos`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: empresaFix.id,
          nombre: `FK Invalida ${suffix}`,
          unidad_medida_id: 999999,
          clasificacion: 'P'
        })
      })
      expect(badFk.status).toBe(400)
    } finally {
      server.close()
    }
  })

  it('enforces empresa assignment on scoped catalogs', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresaA = await Empresa.create({ nombre: `Cat E2E A ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Cat E2E B ${suffix}` })

    const makeUser = async (prefix, permisos, empresaIds = []) => {
      const rol = await Rol.create({ nombre: `${prefix}-rol-${suffix}` })
      for (const nombre of permisos) {
        const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
        await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
      }
      const usuario = await Usuario.create({
        nombre_completo: prefix,
        usuario: `${prefix}-${suffix}`,
        password: 'Secret123!',
        rol_id: rol.id
      })
      for (const empresa_id of empresaIds) {
        await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id })
      }
      return usuario
    }

    const admin = await makeUser('cat-e2e-admin', ALL_PERMS, [empresaA.id])
    const userB = await makeUser('cat-e2e-b', ['productos:gestionar'], [empresaB.id])
    const none = await makeUser('cat-e2e-none', ['productos:gestionar'])
    const almacenero = await makeUser('cat-e2e-alm', ['almacenes:gestionar'], [empresaA.id])

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/monedas', monedasRouter)
    app.use('/api/unidades-medida', unidadesRouter)
    app.use('/api/condiciones-pago', condicionesRouter)
    app.use('/api/productos', productosRouter)
    app.use('/api/servicios', serviciosRouter)
    app.use('/api/almacenes', almacenesRouter)
    app.use('/api/centros-costos', centrosRouter)
    app.use('/api/empresas', empresasOpcionesRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    const login = async (usuario) => {
      const indexRes = await fetch(`${base}/`)
      const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}`
        },
        body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' })
      })
      expect(loginRes.status).toBe(200)
      const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
      return {
        csrf,
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}; access_token=${token}`
        }
      }
    }

    try {
      const adminS = await login(admin)
      const userBS = await login(userB)
      const noneS = await login(none)
      const almaceneroS = await login(almacenero)

      // (a) admin assigned to A creates a producto in A
      const created = await fetch(`${base}/api/productos`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: empresaA.id,
          nombre: `Producto E2E ${suffix}`,
          sku: `SKU-${suffix}`,
          unidad_medida_id: 1,
          clasificacion: 'P'
        })
      })
      expect(created.status).toBe(201)
      const createdId = (await created.json()).data.id

      const adminList = await (
        await fetch(`${base}/api/productos`, { headers: adminS.headers })
      ).json()
      expect(adminList.data.some((row) => row.id === createdId)).toBe(true)

      // (b) Catálogo global: userB (empresa B) SÍ puede ver/editar el producto de A
      expect(
        (await fetch(`${base}/api/productos/${createdId}`, { headers: userBS.headers })).status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/productos/${createdId}`, {
            method: 'PATCH',
            headers: userBS.headers,
            body: JSON.stringify({ nombre: 'hackeado' })
          })
        ).status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/productos?empresa_id=${empresaA.id}`, {
            headers: userBS.headers
          })
        ).status
      ).toBe(200)

      const listB = await (await fetch(`${base}/api/productos`, { headers: userBS.headers })).json()
      expect(listB.data.some((row) => row.id === createdId)).toBe(true)

      // (c) unassigned user: empresas/opciones vacío (scope propio), pero catálogo global sí lista/crea
      const opsNone = await (
        await fetch(`${base}/api/empresas/opciones`, { headers: noneS.headers })
      ).json()
      expect(opsNone.data).toEqual([])
      const listNone = await (
        await fetch(`${base}/api/productos`, { headers: noneS.headers })
      ).json()
      expect(listNone.data.length).toBeGreaterThan(0)
      expect(
        (
          await fetch(`${base}/api/productos`, {
            method: 'POST',
            headers: noneS.headers,
            body: JSON.stringify({
              nombre: `X ${suffix}`,
              unidad_medida_id: 1,
              clasificacion: 'P'
            })
          })
        ).status
      ).toBe(201)

      // (d) duplicate SKU same empresa -> 409
      const dupSku = await fetch(`${base}/api/productos`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: empresaA.id,
          nombre: `Producto Dup ${suffix}`,
          sku: `SKU-${suffix}`,
          unidad_medida_id: 1,
          clasificacion: 'NP'
        })
      })
      expect(dupSku.status).toBe(409)

      // (e) empresas/opciones honors any-of (almacenes only, assigned A)
      const opsAlm = await (
        await fetch(`${base}/api/empresas/opciones`, { headers: almaceneroS.headers })
      ).json()
      expect(opsAlm.data.map((e) => e.id)).toEqual([empresaA.id])

      // (f) cross-empresa403 en almacenes/centros/servicios (M16)
      const almacenA = await Almacen.create({
        empresa_id: empresaA.id,
        codigo: `AL${suffix % 100000}`,
        nombre: `Alm E2E ${suffix}`
      })
      const centroA2 = await CentroCosto.create({
        empresa_id: empresaA.id,
        clave: `CE${suffix % 10000}`,
        nombre: `Centro E2E ${suffix}`
      })
      await PresupuestoCentroCosto.create({
        empresa_id: empresaA.id,
        centro_costo_id: centroA2.id,
        anio: 2026,
        mes: 0,
        grupo: '',
        monto_asignado: 10000000
      })
      const servA = await Servicio.create({
        empresa_id: empresaA.id,
        nombre: `Serv E2E ${suffix}`
      })
      const almBUser = await makeUser('cat-e2e-almB', ['almacenes:gestionar'], [empresaB.id])
      const centroBUser = await makeUser(
        'cat-e2e-centroB',
        ['centros_costos:gestionar'],
        [empresaB.id]
      )
      const servBUser = await makeUser('cat-e2e-servB', ['servicios:gestionar'], [empresaB.id])
      const almBS = await login(almBUser)
      const centroBS = await login(centroBUser)
      const servBS = await login(servBUser)
      expect(
        (await fetch(`${base}/api/almacenes/${almacenA.id}`, { headers: almBS.headers })).status
      ).toBe(403)
      expect(
        (await fetch(`${base}/api/centros-costos/${centroA2.id}`, { headers: centroBS.headers }))
          .status
      ).toBe(403)
      // Servicios globales: otro usuario/empresa sí puede consultarlo
      expect(
        (await fetch(`${base}/api/servicios/${servA.id}`, { headers: servBS.headers })).status
      ).toBe(200)

      // (g) almacén predeterminado: solo uno por empresa; el nuevo limpia al anterior
      const almDef1 = await fetch(`${base}/api/almacenes`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: empresaA.id,
          codigo: `ALD1${suffix % 100000}`,
          nombre: `Alm Def1 ${suffix}`,
          es_default: true
        })
      })
      expect(almDef1.status).toBe(201)
      const almDef2 = await fetch(`${base}/api/almacenes`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: empresaA.id,
          codigo: `ALD2${suffix % 100000}`,
          nombre: `Alm Def2 ${suffix}`,
          es_default: true
        })
      })
      expect(almDef2.status).toBe(201)
      const def2 = (await almDef2.json()).data
      const almAtras = await Almacen.findByPk(almacenA.id)
      const def1Row = await Almacen.findOne({ where: { codigo: `ALD1${suffix % 100000}` } })
      expect(almAtras.es_default).toBeFalsy()
      expect(def1Row.es_default).toBeFalsy()
      expect(def2.es_default).toBeTruthy()
      const opsAlmDef = await (
        await fetch(`${base}/api/almacenes/opciones?empresa_id=${empresaA.id}`, {
          headers: almaceneroS.headers
        })
      ).json()
      expect(opsAlmDef.data.find((a) => a.es_default)?.id).toBe(def2.id)
    } finally {
      server.close()
    }
  })

  it('opciones endpoints admit every consuming module permission', async () => {
    setupAssociations()
    const suffix = Date.now()

    const makeUser = async (prefix, permisos) => {
      const rol = await Rol.create({ nombre: `${prefix}-rol-${suffix}` })
      for (const nombre of permisos) {
        const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
        await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
      }
      return Usuario.create({
        nombre_completo: prefix,
        usuario: `${prefix}-${suffix}`,
        password: 'Secret123!',
        rol_id: rol.id
      })
    }

    const pagoUser = await makeUser('cat-ops-pago', ['pagos:gestionar'])
    const tempUser = await makeUser('cat-ops-temp', [
      'temporadas:gestionar',
      'solicitudes:gestionar'
    ])
    const invSolUser = await makeUser('cat-ops-invsol', ['inventario:solicitar'])
    const provUser = await makeUser('cat-ops-prov', ['proveedores:gestionar'])
    const cotUser = await makeUser('cat-ops-cot', ['cotizaciones:gestionar'])
    const solUser = await makeUser('cat-ops-sol', ['solicitudes:gestionar'])
    const presUser = await makeUser('cat-ops-pres', ['presupuestos:gestionar'])

    const empresaOps = await Empresa.create({ nombre: `CotOps Emp ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: cotUser.id, empresa_id: empresaOps.id })
    const unidadOps = await UnidadMedida.create({
      codigo: `UT${suffix % 100000000}`,
      nombre: `CotOps Unidad ${suffix}`
    })
    await Producto.create({
      empresa_id: empresaOps.id,
      nombre: `CotOps Prod ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidadOps.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/monedas', monedasRouter)
    app.use('/api/condiciones-pago', condicionesRouter)
    app.use('/api/productos', productosRouter)
    app.use('/api/servicios', serviciosRouter)
    app.use('/api/empresas', empresasOpcionesRouter)
    app.use('/api/centros-costos', centrosRouter)
    app.use('/api/proveedores', proveedoresRouter)
    app.use('/api/temporadas', temporadasRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    const login = async (usuario) => {
      const indexRes = await fetch(`${base}/`)
      const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}`
        },
        body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' })
      })
      expect(loginRes.status).toBe(200)
      const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
      return {
        Cookie: `csrf_token=${csrf}; access_token=${token}`,
        'x-csrf-token': csrf
      }
    }

    try {
      const provS = await login(provUser)
      const cotS = await login(cotUser)
      const solS = await login(solUser)
      const presS = await login(presUser)

      // I3: monedas/opciones para su consumidor proveedores (antes 403)
      expect((await fetch(`${base}/api/monedas/opciones`, { headers: provS })).status).toBe(200)
      // I4-I7: cotizaciones consume monedas, condiciones, productos, servicios
      expect((await fetch(`${base}/api/monedas/opciones`, { headers: cotS })).status).toBe(200)
      expect((await fetch(`${base}/api/condiciones-pago/opciones`, { headers: cotS })).status).toBe(
        200
      )
      expect((await fetch(`${base}/api/productos/opciones`, { headers: cotS })).status).toBe(200)
      expect((await fetch(`${base}/api/servicios/opciones`, { headers: cotS })).status).toBe(200)
      const prodOps = await (
        await fetch(`${base}/api/productos/opciones`, { headers: cotS })
      ).json()
      expect(prodOps.data[0]).toHaveProperty('unidad_medida_id')
      expect(prodOps.data[0]).not.toHaveProperty('empresa')
      // Catálogo global: el parámetro empresa_id se ignora, devuelve todas las opciones
      const prodOpsFiltradas = await (
        await fetch(`${base}/api/productos/opciones?empresa_id=999999`, {
          headers: cotS
        })
      ).json()
      expect(prodOpsFiltradas.data.length).toBeGreaterThan(0)
      expect(prodOpsFiltradas.data.length).toBe(prodOps.data.length)
      // solicitudes consume empresas/opciones
      expect((await fetch(`${base}/api/empresas/opciones`, { headers: solS })).status).toBe(200)
      // pagos (solo su permiso) consume proveedores, monedas y empresas
      const pagoS = await login(pagoUser)
      expect((await fetch(`${base}/api/proveedores/opciones`, { headers: pagoS })).status).toBe(200)
      expect((await fetch(`${base}/api/monedas/opciones`, { headers: pagoS })).status).toBe(200)
      expect((await fetch(`${base}/api/empresas/opciones`, { headers: pagoS })).status).toBe(200)
      // inventario:solicitar consume empresas, productos y centros
      const invSolS = await login(invSolUser)
      expect((await fetch(`${base}/api/empresas/opciones`, { headers: invSolS })).status).toBe(200)
      expect((await fetch(`${base}/api/productos/opciones`, { headers: invSolS })).status).toBe(200)
      expect(
        (await fetch(`${base}/api/centros-costos/opciones`, { headers: invSolS })).status
      ).toBe(200)
      // temporadas: CRUD básico + opciones para solicitudes
      const tempS = await login(tempUser)
      const tempCreate = await fetch(`${base}/api/temporadas`, {
        method: 'POST',
        headers: { ...tempS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ temporada: `cat-e2e-${String(suffix).slice(-8)}` })
      })
      expect(tempCreate.status).toBe(201)
      const tempId = (await tempCreate.json()).data.id
      const tempOps = await fetch(`${base}/api/temporadas/opciones`, { headers: tempS })
      expect(tempOps.status).toBe(200)
      expect((await tempOps.json()).data.some((t) => t.id === tempId)).toBe(true)
      const tempOff = await fetch(`${base}/api/temporadas/${tempId}`, {
        method: 'DELETE',
        headers: tempS
      })
      // DELETE de temporadas no existe como ruta separada: desactivar vía PATCH activo=false
      expect([200, 404]).toContain(tempOff.status)
      const tempPatch = await fetch(`${base}/api/temporadas/${tempId}`, {
        method: 'PATCH',
        headers: { ...tempS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: false })
      })
      expect(tempPatch.status).toBe(200)
      // presupuestos consume empresas/opciones y centros/opciones
      expect((await fetch(`${base}/api/empresas/opciones`, { headers: presS })).status).toBe(200)
      expect((await fetch(`${base}/api/centros-costos/opciones`, { headers: presS })).status).toBe(
        200
      )
    } finally {
      server.close()
    }
  })
})
