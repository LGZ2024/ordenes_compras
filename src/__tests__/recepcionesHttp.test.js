import { afterAll, describe, expect, it, jest } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { solicitudesRouter } from '../modules/compras/routes/solicitudes.routes.js'
import { cotizacionesRouter } from '../modules/compras/routes/cotizaciones.routes.js'
import { presupuestosRouter } from '../modules/compras/routes/presupuestos.routes.js'
import { ordenesRouter } from '../modules/compras/routes/ordenes.routes.js'
import { recepcionesRouter } from '../modules/compras/routes/recepciones.routes.js'
import { createRecepcion } from '../modules/compras/services/recepciones.service.js'
import { Recepcion } from '../models/recepciones.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Proveedor } from '../models/proveedores.js'
import { Producto } from '../models/productos.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { CondicionPago } from '../models/condiciones_pago.js'
import { Temporada } from '../models/temporadas.js'
import { Almacen } from '../models/almacenes.js'

const metodoPagoId = async () =>
  (await MetodoPago.findOne({ where: { activo: true }, order: [['id', 'ASC']] }))?.id
const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('recepciones HTTP', () => {
  afterAll(
    () =>
      cleanupFixtures([
        'rcp-admin-',
        'rcp-lim-',
        'rcp-for-',
        'Rcp E2E ',
        'Rcp Emp ',
        'Rcp Centro ',
        'Rcp Prod ',
        'Rcp Prov ',
        'RCP',
        'RCG'
      ]),
    60000
  )

  it('creates receipts with R1 pendiente, auto estado and list/search', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresa = await Empresa.create({ nombre: `Rcp Emp ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Rcp Emp B ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `RC${suffix % 10000}`,
      nombre: `Rcp Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const unidad = await UnidadMedida.create({
      codigo: `RCP${suffix % 10000000}`,
      nombre: `Unidad Rcp ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Rcp Prod ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      // Sin control de inventario: este archivo no prueba stock (ver inventarioHttp)
      controla_inventario: false
    })
    const proveedor = await Proveedor.create({ razon_social: `Rcp Prov ${suffix}` })
    const [cond] = await CondicionPago.findOrCreate({ where: { nombre: 'Rcp Cond Términos' } })
    const [temporada] = await Temporada.findOrCreate({
      where: { temporada: `Rcp Temp ${suffix}` },
      defaults: { temporada: `Rcp Temp ${suffix}` }
    })

    const PERMS = [
      'recepciones:gestionar',
      'ordenes:gestionar',
      'ordenes:aprobar',
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar'
    ]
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

    const admin = await makeUser('rcp-admin', PERMS, [empresa.id])
    const receiver = await makeUser('rcp-receiver', ['recepciones:gestionar'], [empresa.id])
    const limited = await makeUser('rcp-lim', [])
    const foreign = await makeUser('rcp-for', PERMS, [empresaB.id])

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/cotizaciones', cotizacionesRouter)
    app.use('/api/presupuestos', presupuestosRouter)
    app.use('/api/ordenes', ordenesRouter)
    app.use('/api/recepciones', recepcionesRouter)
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
        Cookie: `csrf_token=${csrf}; access_token=${token}`,
        'x-csrf-token': csrf,
        'Content-Type': 'application/json'
      }
    }

    const crearOCEnviada = async (S, cantidad = 10) => {
      const n = `${suffix}-${Math.floor(Math.random() * 100000)}`
      const solRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          temporada_id: temporada.id,
          tipo: 'material',
          descripcion: `Rcp E2E sol ${n} ${suffix}`,
          justificacion: 'recepciones test',
          fecha_solicitud: '2026-12-10',
          conceptos: [
            {
              descripcion: `Renglon ${n}`,
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad,
              precio_estimado: 5.5
            }
          ]
        })
      })
      expect(solRes.status).toBe(201)
      const sol = (await solRes.json()).data
      expect(
        (await fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)

      const cotRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          solicitud_id: sol.id,
          proveedor_id: proveedor.id,
          fecha_cotizacion: '2026-12-10',
          fecha_vigencia: '2026-12-31',
          dias_entrega: 5,
          condicion_pago_id: cond.id,
          conceptos: [
            {
              concepto_solicitud_id: sol.conceptos[0].id,
              descripcion: `Cot ${n}`,
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad,
              precio_unitario: 5.5,
              impuestos: []
            }
          ]
        })
      })
      expect(cotRes.status).toBe(201)
      const cot = (await cotRes.json()).data
      expect(
        (await fetch(`${base}/api/cotizaciones/${cot.id}/recibir`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
            method: 'POST',
            headers: S
          })
        ).status
      ).toBe(200)

      const createRes = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          metodo_pago_id: await metodoPagoId(),
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cot.conceptos[0].id, cantidad }]
        })
      })
      expect(createRes.status).toBe(201)
      const orden = (await createRes.json()).data

      const decRes = await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({ estado: 'aprobada' })
      })
      expect(decRes.status).toBe(200)
      expect(
        (await fetch(`${base}/api/ordenes/${orden.id}/enviar`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)

      const det = (await (await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })).json())
        .data
      expect(det.estado).toBe('enviada')
      return { orden: det, sol, cot }
    }

    try {
      const S = await login(admin)
      const recS = await login(receiver)
      const limS = await login(limited)
      const forS = await login(foreign)

      const { orden } = await crearOCEnviada(S, 10)
      const linea = orden.conceptos[0]

      // receiver-only debe poder obtener OCs enviadas y registrar sin ordenes:gestionar
      const opcionesRc = await fetch(`${base}/api/recepciones/opciones-ordenes`, {
        headers: recS
      })
      expect(opcionesRc.status).toBe(200)
      const opcion = (await opcionesRc.json()).data.find((o) => o.id === orden.id)
      expect(opcion.conceptos[0].pendiente).toBe(10)
      const opcionesForeign = await fetch(`${base}/api/recepciones/opciones-ordenes`, {
        headers: forS
      })
      expect(opcionesForeign.status).toBe(200)
      expect((await opcionesForeign.json()).data.some((o) => o.id === orden.id)).toBe(false)

      const rcReceiver = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: recS,
        body: JSON.stringify({
          orden_compra_id: orden.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 1 }]
        })
      })
      expect(rcReceiver.status).toBe(201)

      // duplicated concept IDs must fail as input validation, before unique index
      const duplicate = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: orden.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [
            { concepto_orden_id: linea.id, cantidad_recibida: 1 },
            { concepto_orden_id: linea.id, cantidad_recibida: 1 }
          ]
        })
      })
      expect(duplicate.status).toBe(400)

      // DECIMAL(12,2) upper bound must be rejected by Zod, not database ->500
      const tooLargeReject = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: orden.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [
            { concepto_orden_id: linea.id, cantidad_recibida: 0, cantidad_rechazada: 10000000000 }
          ]
        })
      })
      expect(tooLargeReject.status).toBe(400)

      // ---- recepción parcial (5 de10, rechaza4 -> no consume pendiente, R1) ----
      const rc1Res = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: orden.id,
          fecha_recepcion: '2026-12-12',
          observaciones: 'parcial',
          conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 5, cantidad_rechazada: 4 }]
        })
      })
      expect(rc1Res.status).toBe(201)
      const rc1 = (await rc1Res.json()).data
      expect(rc1.folio).toMatch(/^REC-\d{4}-\d{4}$/)
      expect(rc1.estado).toBe('parcial') // recibida > 0 pese a rechazadas
      expect(Number(rc1.conceptos[0].cantidad_recibida)).toBe(5)

      const opcionesTrasRechazo = (
        await (await fetch(`${base}/api/recepciones/opciones-ordenes`, { headers: recS })).json()
      ).data.find((o) => o.id === orden.id)
      expect(opcionesTrasRechazo.conceptos[0].pendiente).toBe(4)

      // pendiente R1 = 10 - 1 - 5 (rechazada4 NO consume) -> segunda recepción de4 cabe
      const rc2Res = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: orden.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 4 }]
        })
      })
      expect(rc2Res.status).toBe(201)
      const rc2 = (await rc2Res.json()).data
      expect(rc2.estado).toBe('completa') // acumulada sobre la OC
      const opcionesCompletas = (
        await (await fetch(`${base}/api/recepciones/opciones-ordenes`, { headers: recS })).json()
      ).data
      expect(opcionesCompletas.some((o) => o.id === orden.id)).toBe(false)

      // la recepción anterior NO se re-escribe
      const rc1Get = (
        await (await fetch(`${base}/api/recepciones/${rc1.id}`, { headers: S })).json()
      ).data
      expect(rc1Get.estado).toBe('parcial')
      expect(rc1Get.historial.length).toBeGreaterThanOrEqual(1)
      expect(rc1Get.historial[0].entidad).toBe('recepcion')

      // ---- list / search / filtros ----
      const listAll = (
        await (
          await fetch(`${base}/api/recepciones?orden_compra_id=${orden.id}`, { headers: S })
        ).json()
      ).data
      expect(listAll.length).toBe(3)
      const bySearch = (
        await (
          await fetch(`${base}/api/recepciones?search=${encodeURIComponent(rc1.folio)}`, {
            headers: S
          })
        ).json()
      ).data
      expect(bySearch.some((r) => r.id === rc1.id)).toBe(true)
      const byEstado = (
        await (await fetch(`${base}/api/recepciones?estado=completa`, { headers: S })).json()
      ).data
      expect(byEstado.some((r) => r.id === rc2.id)).toBe(true)
      expect(byEstado.every((r) => r.estado === 'completa')).toBe(true)

      // ---- sin permiso ->403 en las5 rutas ----
      expect((await fetch(`${base}/api/recepciones`, { headers: limS })).status).toBe(403)
      expect(
        (await fetch(`${base}/api/recepciones/opciones-ordenes`, { headers: limS })).status
      ).toBe(403)
      expect(
        (
          await fetch(`${base}/api/recepciones/${rc1.id}`, {
            method: 'PATCH',
            headers: limS,
            body: JSON.stringify({ observaciones: 'x' })
          })
        ).status
      ).toBe(403)
      expect((await fetch(`${base}/api/recepciones/${rc1.id}`, { headers: limS })).status).toBe(403)
      expect(
        (await fetch(`${base}/api/recepciones/${rc1.id}`, { method: 'DELETE', headers: limS }))
          .status
      ).toBe(403)
      expect(
        (
          await fetch(`${base}/api/recepciones`, {
            method: 'POST',
            headers: limS,
            body: JSON.stringify({ orden_compra_id: orden.id, fecha_recepcion: '2026-12-12' })
          })
        ).status
      ).toBe(403)

      // ---- cross-empresa ->403 ----
      expect((await fetch(`${base}/api/recepciones/${rc1.id}`, { headers: forS })).status).toBe(403)
      expect(
        (
          await fetch(`${base}/api/recepciones`, {
            method: 'POST',
            headers: forS,
            body: JSON.stringify({
              orden_compra_id: orden.id,
              fecha_recepcion: '2026-12-12',
              conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 1 }]
            })
          })
        ).status
      ).toBe(403)
    } finally {
      server.close()
    }
  }, 60000)

  it('enforces R1 cap, estado recompute and state guards', async () => {
    setupAssociations()
    const suffix = Date.now() + 1

    const empresa = await Empresa.create({ nombre: `Rcp Emp G ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `RG${suffix % 10000}`,
      nombre: `Rcp Centro G ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const unidad = await UnidadMedida.create({
      codigo: `RCG${suffix % 10000000}`,
      nombre: `Unidad Rcg ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Rcp Prod G ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: false
    })
    const proveedor = await Proveedor.create({ razon_social: `Rcp Prov G ${suffix}` })
    const [cond] = await CondicionPago.findOrCreate({ where: { nombre: 'Rcp Cond Términos' } })
    const [temporada] = await Temporada.findOrCreate({
      where: { temporada: `Rcp Temp ${suffix}` },
      defaults: { temporada: `Rcp Temp ${suffix}` }
    })

    const PERMS = [
      'recepciones:gestionar',
      'ordenes:gestionar',
      'ordenes:aprobar',
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar'
    ]
    const rol = await Rol.create({ nombre: `rcp-g-rol-${suffix}` })
    for (const nombre of PERMS) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const admin = await Usuario.create({
      nombre_completo: 'rcp-g-admin',
      usuario: `rcp-g-admin-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await UsuarioEmpresa.create({ usuario_id: admin.id, empresa_id: empresa.id })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/cotizaciones', cotizacionesRouter)
    app.use('/api/presupuestos', presupuestosRouter)
    app.use('/api/ordenes', ordenesRouter)
    app.use('/api/recepciones', recepcionesRouter)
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
        Cookie: `csrf_token=${csrf}; access_token=${token}`,
        'x-csrf-token': csrf,
        'Content-Type': 'application/json'
      }
    }

    const crearOCEnviada = async (S, cantidad = 10) => {
      const n = `${suffix}-${Math.floor(Math.random() * 100000)}`
      const solRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          temporada_id: temporada.id,
          tipo: 'material',
          descripcion: `Rcp E2E G ${n} ${suffix}`,
          justificacion: 'recepciones test',
          fecha_solicitud: '2026-12-10',
          conceptos: [
            {
              descripcion: `Renglon G ${n}`,
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad,
              precio_estimado: 5.5
            }
          ]
        })
      })
      expect(solRes.status).toBe(201)
      const sol = (await solRes.json()).data
      expect(
        (await fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)

      const cotRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          solicitud_id: sol.id,
          proveedor_id: proveedor.id,
          fecha_cotizacion: '2026-12-10',
          fecha_vigencia: '2026-12-31',
          dias_entrega: 5,
          condicion_pago_id: cond.id,
          conceptos: [
            {
              concepto_solicitud_id: sol.conceptos[0].id,
              descripcion: `Cot G ${n}`,
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad,
              precio_unitario: 5.5,
              impuestos: []
            }
          ]
        })
      })
      expect(cotRes.status).toBe(201)
      const cot = (await cotRes.json()).data
      expect(
        (await fetch(`${base}/api/cotizaciones/${cot.id}/recibir`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
            method: 'POST',
            headers: S
          })
        ).status
      ).toBe(200)

      const createRes = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          metodo_pago_id: await metodoPagoId(),
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cot.conceptos[0].id, cantidad }]
        })
      })
      expect(createRes.status).toBe(201)
      const orden = (await createRes.json()).data
      expect(
        (
          await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
            method: 'POST',
            headers: S,
            body: JSON.stringify({ estado: 'aprobada' })
          })
        ).status
      ).toBe(200)
      expect(
        (await fetch(`${base}/api/ordenes/${orden.id}/enviar`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)
      const det = (await (await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })).json())
        .data
      expect(det.estado).toBe('enviada')
      return { orden: det, sol }
    }

    try {
      const S = await login(admin)

      const { orden: ordenA } = await crearOCEnviada(S, 10)
      const lineaA = ordenA.conceptos[0]

      // recepción válida parcial (6 de10)
      const rcA = (
        await (
          await fetch(`${base}/api/recepciones`, {
            method: 'POST',
            headers: S,
            body: JSON.stringify({
              orden_compra_id: ordenA.id,
              fecha_recepcion: '2026-12-12',
              conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 6 }]
            })
          })
        ).json()
      ).data
      expect(rcA.estado).toBe('parcial')

      // cap R1:6 ya recibidos +5 excede10
      const capRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenA.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 5 }]
        })
      })
      expect(capRes.status).toBe(400)
      expect((await capRes.json()).message).toContain(
        'La cantidad recibida excede la cantidad ordenada'
      )
      const trasCap = (
        await (
          await fetch(`${base}/api/recepciones?orden_compra_id=${ordenA.id}`, { headers: S })
        ).json()
      ).data
      expect(trasCap.length).toBe(1) // solo la recepción de6; nada persistido del cap

      // cap otra vez: pendiente4,5 excede
      const cap2 = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenA.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 5 }]
        })
      })
      expect(cap2.status).toBe(400)

      // recepción rechazada (todo en0)
      const rcR = (
        await (
          await fetch(`${base}/api/recepciones`, {
            method: 'POST',
            headers: S,
            body: JSON.stringify({
              orden_compra_id: ordenA.id,
              fecha_recepcion: '2026-12-12',
              conceptos: [
                { concepto_orden_id: lineaA.id, cantidad_recibida: 0, cantidad_rechazada: 4 }
              ]
            })
          })
        ).json()
      ).data
      expect(rcR.estado).toBe('rechazada')

      // flip: recibida>0 -> vuelve a parcial (estado siempre auto)
      const flipRes = await fetch(`${base}/api/recepciones/${rcR.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({
          conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 2, cantidad_rechazada: 2 }]
        })
      })
      expect(flipRes.status).toBe(200)
      expect((await flipRes.json()).data.estado).toBe('parcial')

      // el cliente no puede forzar estado
      const forceRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenA.id,
          fecha_recepcion: '2026-12-12',
          estado: 'completa',
          conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 1 }]
        })
      })
      expect(forceRes.status).toBe(201)
      const forceData = (await forceRes.json()).data
      expect(forceData.estado).not.toBe('completa')

      // PATCH cap excluye los renglones viejos de la misma recepción, pero suma otros.
      const patchCap = await fetch(`${base}/api/recepciones/${rcA.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({
          conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 8 }]
        })
      })
      expect(patchCap.status).toBe(400)
      expect((await patchCap.json()).message).toContain(
        'La cantidad recibida excede la cantidad ordenada'
      )
      const rcAUnchanged = (
        await (await fetch(`${base}/api/recepciones/${rcA.id}`, { headers: S })).json()
      ).data
      expect(Number(rcAUnchanged.conceptos[0].cantidad_recibida)).toBe(6)

      // concepto de otra orden ->400
      const { orden: ordenB } = await crearOCEnviada(S, 5)
      const ajenoRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenB.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 1 }]
        })
      })
      expect(ajenoRes.status).toBe(400)

      // completar solo con recepciones completas: guard en completarOrden
      const sinRecibir = await fetch(`${base}/api/ordenes/${ordenB.id}/completar`, {
        method: 'POST',
        headers: S
      })
      expect(sinRecibir.status).toBe(400)
      expect((await sinRecibir.json()).message).toContain(
        'La orden no tiene todas las cantidades recibidas'
      )
      expect(
        (await (await fetch(`${base}/api/ordenes/${ordenB.id}`, { headers: S })).json()).data.estado
      ).toBe('enviada')

      // recepción total de ordenB -> completar pasa
      const detB = (await (await fetch(`${base}/api/ordenes/${ordenB.id}`, { headers: S })).json())
        .data
      const rcBRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenB.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [
            {
              concepto_orden_id: detB.conceptos[0].id,
              cantidad_recibida: Number(detB.conceptos[0].cantidad)
            }
          ]
        })
      })
      expect(rcBRes.status).toBe(201)
      const rcB = (await rcBRes.json()).data
      expect(rcB.estado).toBe('completa')
      const completarB = await fetch(`${base}/api/ordenes/${ordenB.id}/completar`, {
        method: 'POST',
        headers: S
      })
      expect(completarB.status).toBe(200)

      // con orden completada: update/delete de recepción ->409
      const updPost = await fetch(`${base}/api/recepciones/${rcB.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({ observaciones: 'nada' })
      })
      expect(updPost.status).toBe(409)
      expect((await updPost.json()).message).toContain(
        'Solo se pueden modificar recepciones de ordenes enviadas'
      )
      const delPost = await fetch(`${base}/api/recepciones/${rcB.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(delPost.status).toBe(409)
      expect((await delPost.json()).message).toContain(
        'Solo se pueden modificar recepciones de ordenes enviadas'
      )

      // delete en orden enviada ->200 (soft)
      const delOk = await fetch(`${base}/api/recepciones/${rcR.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(delOk.status).toBe(200)
      const gone = await fetch(`${base}/api/recepciones/${rcR.id}`, { headers: S })
      expect(gone.status).toBe(404)

      // borrador: no existe recepción previa — guard de create sobre orden no enviada
      // usa ordenB ya completada (arriba) y su recepción no recibe updates; create ->409
      const createPost = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenB.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: detB.conceptos[0].id, cantidad_recibida: 1 }]
        })
      })
      expect(createPost.status).toBe(409)
      expect((await createPost.json()).message).toContain(
        'Solo se permiten recepciones para ordenes enviadas'
      )

      // retry de folio en conflicto único (paridad OC-, spec Task3)
      let folioColision
      const createRecepcionOriginal = Recepcion.create.bind(Recepcion)
      const spy = jest
        .spyOn(Recepcion, 'create')
        .mockImplementationOnce(async (values, options) => {
          folioColision = values.folio
          // Otro request confirma mismo folio desde otra OC mientras tx actual conserva snapshot.
          await sequelize.query(
            `INSERT INTO recepciones
            (orden_compra_id, folio, fecha_recepcion, recibido_por, estado, created_at, updated_at)
           VALUES (:orden, :folio, '2026-12-12', :usuario, 'parcial', NOW(), NOW())`,
            { replacements: { orden: ordenB.id, folio: values.folio, usuario: admin.id } }
          )
          return createRecepcionOriginal(values, options)
        })
      try {
        const retry = await createRecepcion(
          {
            orden_compra_id: ordenA.id,
            fecha_recepcion: '2026-12-12',
            conceptos: [{ concepto_orden_id: lineaA.id, cantidad_recibida: 1 }]
          },
          admin.id
        )
        expect(retry.folio).toMatch(/^REC-\d{4}-\d{4}$/)
        expect(retry.folio).not.toBe(folioColision)
      } finally {
        spy.mockRestore()
      }

      // almacen_id: válido persiste; de otra empresa ->400
      const { orden: ordenAlm, sol: solAlm } = await crearOCEnviada(S, 2)
      const almacenOk = await Almacen.create({
        empresa_id: solAlm.empresa_id,
        codigo: `ALMX${suffix}`,
        nombre: `Rcp Alm ${suffix}`
      })
      const almRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenAlm.id,
          almacen_id: almacenOk.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: ordenAlm.conceptos[0].id, cantidad_recibida: 1 }]
        })
      })
      expect(almRes.status).toBe(201)
      const almData = (await almRes.json()).data
      expect(almData.almacen_id).toBe(almacenOk.id)
      // detalle embebe el almacén (visible en UI: a dónde fue la recepción)
      expect(almData.almacen.codigo).toBe(almacenOk.codigo)

      const otraEmpresa = await Empresa.create({ nombre: `Rcp Emp X ${suffix}` })
      const almacenAjeno = await Almacen.create({
        empresa_id: otraEmpresa.id,
        codigo: `ALMX${suffix}`,
        nombre: `Rcp Alm X ${suffix}`
      })
      const almAjenoRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenAlm.id,
          almacen_id: almacenAjeno.id,
          fecha_recepcion: '2026-12-12',
          conceptos: [{ concepto_orden_id: ordenAlm.conceptos[0].id, cantidad_recibida: 1 }]
        })
      })
      expect(almAjenoRes.status).toBe(400)
      expect((await almAjenoRes.json()).message).toContain('almacén')
    } finally {
      server.close()
    }
  }, 90000)
})
