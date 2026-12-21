import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { proveedoresRouter } from '../modules/catalogs/routes/proveedores.routes.js'
import { preciosRouter } from '../modules/catalogs/routes/precios.routes.js'
import { productosRouter } from '../modules/catalogs/routes/productos.routes.js'
import { serviciosRouter } from '../modules/catalogs/routes/servicios.routes.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { Proveedor } from '../models/proveedores.js'
import { ProveedorProducto } from '../models/proveedor_productos.js'
import { ProveedorServicio } from '../models/proveedor_servicios.js'
import { Producto } from '../models/productos.js'
import { Servicio } from '../models/servicios.js'
import { UnidadMedida } from '../models/unidades_medidas.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip
let unitFixturePrefix = null

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('precios proveedor HTTP', () => {
  afterAll(() =>
    cleanupFixtures(
      [
        'prec-emp-',
        'prec-admin-',
        'prec-userb-',
        'prec-none-',
        'prec-cot-',
        'prec-prov-',
        'prec-provnone-',
        'prec-provb-',
        'Prec Emp ',
        'Prec E2E ',
        'Prod Prec ',
        unitFixturePrefix
      ].filter(Boolean)
    )
  )

  it('enforces permissions, empresa scope and composite uniqueness', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresaA = await Empresa.create({ nombre: `Prec Emp A ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Prec Emp B ${suffix}` })
    unitFixturePrefix = `UP${suffix}`
    const unidad = await UnidadMedida.create({
      codigo: unitFixturePrefix,
      nombre: `Unidad Prec ${suffix}`
    })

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

    const ALL = [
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
      'monedas:gestionar'
    ]

    const admin = await makeUser('prec-admin', ALL, [empresaA.id])
    const userB = await makeUser('prec-userb', ['productos:gestionar'], [empresaB.id])
    const none = await makeUser('prec-none', ['productos:gestionar'])
    const cotizador = await makeUser('prec-cot', ['cotizaciones:gestionar'], [empresaA.id])
    const provOnly = await makeUser('prec-prov', ['proveedores:gestionar'], [empresaA.id])
    const provNoEmpresa = await makeUser('prec-provnone', ['proveedores:gestionar'])
    const provB = await makeUser('prec-provb', ['proveedores:gestionar'], [empresaB.id])

    const proveedor = await Proveedor.create({ razon_social: `Prec E2E ${suffix}` })
    const productoA = await Producto.create({
      empresa_id: empresaA.id,
      nombre: `Prod Prec A ${suffix}`,
      unidad_medida_id: unidad.id,
      clasificacion: 'P'
    })
    const productoB = await Producto.create({
      empresa_id: empresaB.id,
      nombre: `Prod Prec B ${suffix}`,
      unidad_medida_id: unidad.id,
      clasificacion: 'P'
    })
    const servicioA = await Servicio.create({
      empresa_id: empresaA.id,
      nombre: `Serv Prec A ${suffix}`
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/proveedores', proveedoresRouter)
    app.use('/api/proveedores', preciosRouter)
    app.use('/api/productos', productosRouter)
    app.use('/api/servicios', serviciosRouter)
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
      const cotS = await login(cotizador)
      const provS = await login(provOnly)
      const rowsUrl = `${base}/api/proveedores/${proveedor.id}/productos`

      // 1) permission matrix: no perms -> 403
      expect((await fetch(rowsUrl, { headers: noneS.headers })).status).toBe(403)

      // 2) admin adds a row (empresa A), duplicate -> 409, list includes producto nombre
      const add = await fetch(rowsUrl, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          producto_id: productoA.id,
          precio_unitario: 10.5,
          moneda: 'MXN',
          dias_entrega: 3
        })
      })
      expect(add.status).toBe(201)
      const dup = await fetch(rowsUrl, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ producto_id: productoA.id })
      })
      expect(dup.status).toBe(409)
      const list = await (await fetch(rowsUrl, { headers: adminS.headers })).json()
      expect(list.data).toHaveLength(1)
      expect(list.data[0].producto.nombre).toContain('Prod Prec A')

      const cotizadorList = await fetch(rowsUrl, { headers: cotS.headers })
      expect(cotizadorList.status).toBe(200)
      expect((await cotizadorList.json()).data.map((row) => row.producto_id)).toEqual([
        productoA.id
      ])
      expect(
        (
          await fetch(rowsUrl, {
            method: 'POST',
            headers: cotS.headers,
            body: JSON.stringify({ producto_id: productoA.id, precio_unitario: 15 })
          })
        ).status
      ).toBe(403)

      // 3) adding a producto of empresa B (not assigned to admin) -> 403
      const crossEmpresa = await fetch(rowsUrl, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ producto_id: productoB.id })
      })
      expect(crossEmpresa.status).toBe(403)

      // 4) unassigned user: options empty + add blocked
      const opsNone = await (
        await fetch(`${base}/api/productos/opciones`, { headers: noneS.headers })
      ).json()
      expect(opsNone.data).toEqual([])
      expect(
        (
          await fetch(rowsUrl, {
            method: 'POST',
            headers: noneS.headers,
            body: JSON.stringify({ producto_id: productoA.id })
          })
        ).status
      ).toBe(403)

      // 5) any-of opciones: prov-only reads productos+servicios opciones; productos-only reads productos but not servicios
      expect(
        (await fetch(`${base}/api/productos/opciones`, { headers: provS.headers })).status
      ).toBe(200)
      expect(
        (await fetch(`${base}/api/servicios/opciones`, { headers: provS.headers })).status
      ).toBe(200)
      expect(
        (await fetch(`${base}/api/productos/opciones`, { headers: userBS.headers })).status
      ).toBe(200)
      expect(
        (await fetch(`${base}/api/servicios/opciones`, { headers: userBS.headers })).status
      ).toBe(403)
      const ops = await (
        await fetch(`${base}/api/productos/opciones`, { headers: provS.headers })
      ).json()
      expect(Object.keys(ops.data[0]).sort()).toEqual([
        'controla_inventario',
        'descripcion',
        'empresa',
        'id',
        'nombre',
        'sku',
        'unidad_medida_id'
      ])

      // 6) negative price -> 400 (Zod; schema CHECK is the backstop)
      const badPrice = await fetch(rowsUrl, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ producto_id: productoB.id, precio_unitario: -1 })
      })
      expect(badPrice.status).toBe(400)

      // 7) PATCH price + DELETE deactivates
      const patch = await fetch(`${rowsUrl}/${productoA.id}`, {
        method: 'PATCH',
        headers: adminS.headers,
        body: JSON.stringify({ precio_unitario: 12.75 })
      })
      expect(patch.status).toBe(200)
      expect(Number((await patch.json()).data.precio_unitario)).toBe(12.75)

      const del = await fetch(`${rowsUrl}/${productoA.id}`, {
        method: 'DELETE',
        headers: adminS.headers
      })
      expect(del.status).toBe(200)
      const after = await (await fetch(rowsUrl, { headers: adminS.headers })).json()
      expect(after.data[0].activo).toBe(false)

      // servicios: nested flow works too
      const servAdd = await fetch(`${base}/api/proveedores/${proveedor.id}/servicios`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({ servicio_id: servicioA.id, precio_unitario: 99 })
      })
      expect(servAdd.status).toBe(201)
      expect(
        (
          await fetch(`${base}/api/proveedores/${proveedor.id}/servicios`, {
            headers: adminS.headers
          })
        ).status
      ).toBe(200)

      // I9) listados con scope de empresa: filas de otra empresa invisibles
      await ProveedorProducto.create({
        proveedor_id: proveedor.id,
        producto_id: productoB.id,
        precio_unitario: 99,
        moneda: 'MXN'
      })
      const cotizadorScopedList = await fetch(rowsUrl, { headers: cotS.headers })
      expect((await cotizadorScopedList.json()).data.map((row) => row.producto_id)).toEqual([
        productoA.id
      ])
      const servicioB = await Servicio.create({
        empresa_id: empresaB.id,
        nombre: `Serv Prec B ${suffix}`
      })
      await ProveedorServicio.create({
        proveedor_id: proveedor.id,
        servicio_id: servicioB.id,
        precio_unitario: 88,
        moneda: 'MXN'
      })

      const listA = await (await fetch(rowsUrl, { headers: provS.headers })).json()
      expect(listA.data).toHaveLength(1)
      expect(listA.data.every((r) => r.producto.empresa_id === empresaA.id)).toBe(true)

      const provNoEmpS = await login(provNoEmpresa)
      const listNoEmp = await (await fetch(rowsUrl, { headers: provNoEmpS.headers })).json()
      expect(listNoEmp.data).toHaveLength(0)

      const servListA = await (
        await fetch(`${base}/api/proveedores/${proveedor.id}/servicios`, {
          headers: provS.headers
        })
      ).json()
      expect(servListA.data).toHaveLength(1)
      expect(servListA.data.every((r) => r.servicio.empresa_id === empresaA.id)).toBe(true)

      // M16: PATCH/DELETE cross-empresa ->403; fila inexistente ->404
      const provBS = await login(provB)
      const crossPatch = await fetch(`${rowsUrl}/${productoA.id}`, {
        method: 'PATCH',
        headers: provBS.headers,
        body: JSON.stringify({ precio_unitario: 1 })
      })
      expect(crossPatch.status).toBe(403)
      const crossDel = await fetch(`${rowsUrl}/${productoA.id}`, {
        method: 'DELETE',
        headers: provBS.headers
      })
      expect(crossDel.status).toBe(403)
      const missingRow = await fetch(`${rowsUrl}/999999`, {
        method: 'PATCH',
        headers: provS.headers,
        body: JSON.stringify({ precio_unitario: 1 })
      })
      expect(missingRow.status).toBe(404)
    } finally {
      server.close()
    }
  })
})
