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
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { Proveedor } from '../models/proveedores.js'
import { Producto } from '../models/productos.js'
import { Temporada } from '../models/temporadas.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { OrdenCompra } from '../models/ordenes_compra.js'
import { CondicionPago } from '../models/condiciones_pago.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('ordenes HTTP', () => {
  afterAll(
    () =>
      cleanupFixtures([
        'ord-admin-',
        'ord-user-',
        'ord-lim-',
        'ord-for-',
        'ord-approver-only-',
        'Ord E2E ',
        'Ord Emp ',
        'Ord Centro ',
        'Ord Prod ',
        'Ord Prov ',
        'ORDU'
      ]),
    60000
  )

  it('covers draft creation, proration, guards and options', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresa = await Empresa.create({ nombre: `Ord Emp ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Ord Emp B ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `OR${suffix % 10000}`,
      nombre: `Ord Centro ${suffix}`
    })
    const unidad = await UnidadMedida.create({
      codigo: `ORDU${suffix % 10000000}`,
      nombre: `Unidad Ord ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Ord Prod ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id
    })
    const proveedor = await Proveedor.create({ razon_social: `Ord Prov ${suffix}` })
    const [temporada] = await Temporada.findOrCreate({
      where: { temporada: '2026-2027' },
      defaults: { temporada: '2026-2027', activo: true }
    })
    const [cond] = await CondicionPago.findOrCreate({ where: { nombre: 'Ord Cond Términos' } })

    const PERMS = [
      'ordenes:gestionar',
      'ordenes:aprobar',
      'recepciones:gestionar',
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

    const admin = await makeUser('ord-admin', PERMS, [empresa.id])
    const limited = await makeUser('ord-lim', [])
    const foreign = await makeUser('ord-for', PERMS, [empresaB.id])
    const approverOnly = await makeUser('ord-approver-only', ['ordenes:aprobar'], [empresa.id])
    const sinPermisoAprob = await makeUser('ord-user', ['ordenes:gestionar'], [empresa.id])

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

    // Crea solicitud aprobada (sin cotizar) — estado base cotizable
    const crearSolicitud = async (S, etiqueta) => {
      const solRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          tipo: 'material',
          temporada_id: temporada.id,
          descripcion: `Ord E2E ${etiqueta} ${suffix}`,
          justificacion: 'ordenes test',
          fecha_solicitud: '2026-12-10',
          conceptos: [
            {
              descripcion: `Renglon ${etiqueta}`,
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_estimado: 5.5
            }
          ]
        })
      })
      expect(solRes.status).toBe(201)
      const sol = (await solRes.json()).data
      const apr = await fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(apr.status).toBe(200)
      return sol
    }

    // Prepara solicitud aprobada + cotización seleccionada (+ override de fecha_vigencia)
    const preparar = async (S, overrides = {}, conceptoImpuestos = null, conceptoExtra = {}) => {
      const n = `${suffix}-${Math.floor(Math.random() * 100000)}`
      const sol = await crearSolicitud(S, `sol ${n}`)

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
          ...overrides,
          conceptos: [
            {
              concepto_solicitud_id: sol.conceptos[0].id,
              descripcion: `Cot ${n}`,
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_unitario: 5.5,
              ...conceptoExtra,
              impuestos: conceptoImpuestos || [
                {
                  codigo_impuesto: 'IVA16',
                  tipo_impuesto: 'traslado',
                  tipo_factor: 'tasa',
                  tasa_cuota: 16,
                  base: 55
                }
              ]
            }
          ]
        })
      })
      expect(cotRes.status).toBe(201)
      const cot = (await cotRes.json()).data
      const recibir = await fetch(`${base}/api/cotizaciones/${cot.id}/recibir`, {
        method: 'POST',
        headers: S
      })
      expect(recibir.status).toBe(200)
      const seleccionar = await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
        method: 'POST',
        headers: S
      })
      expect(seleccionar.status).toBe(200)
      return { sol, cot }
    }

    try {
      const S = await login(admin)
      const apprS = await login(approverOnly)
      const limS = await login(limited)
      const forS = await login(foreign)

      // ============ A) create happy path ============
      const { sol, cot } = await preparar(S)
      const ccId = cot.conceptos[0].id
      const createRes = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: ccId, cantidad: 5 }]
        })
      })
      expect(createRes.status).toBe(201)
      const orden = (await createRes.json()).data
      expect(orden.estado).toBe('borrador')
      expect(orden.condicionPago?.nombre).toBeTruthy()
      expect(orden.factura_estatus).toBe('pendiente')
      expect(orden.aprobaciones).toHaveLength(1)
      expect(orden.aprobaciones[0].aprobador_id).toBe(admin.id)
      expect(orden.aprobaciones[0].nivel).toBe(1)

      // enviar-proveedor: guards en borrador (409 estado, 403 sin permiso)
      const envBorrador = await fetch(`${base}/api/ordenes/${orden.id}/enviar-proveedor`, {
        method: 'POST',
        headers: S
      })
      expect(envBorrador.status).toBe(409)
      const envSinPerm = await fetch(`${base}/api/ordenes/${orden.id}/enviar-proveedor`, {
        method: 'POST',
        headers: limS
      })
      expect(envSinPerm.status).toBe(403)

      expect(orden.solicitud.id).toBe(sol.id)
      expect(orden.proveedor.id).toBe(proveedor.id)
      expect(orden.moneda).toBe(cot.moneda)
      expect(Number(orden.tipo_cambio_mxn)).toBe(Number(cot.tipo_cambio_mxn))
      // prorrateo: base=ROUND(55*5/10,4)=27.5; tasa16 -> importe4.4
      expect(Number(orden.subtotal)).toBe(27.5)
      expect(Number(orden.impuestos)).toBe(4.4)
      expect(Number(orden.retenciones)).toBe(0)
      expect(Number(orden.total)).toBe(31.9)
      const oc = orden.conceptos[0]
      expect(Number(oc.cantidad)).toBe(5)
      expect(Number(oc.precio_unitario)).toBe(5.5)
      expect(Number(oc.impuestos)).toBe(4.4)
      expect(Number(oc.total)).toBe(31.9)
      expect(Number(oc.impuestosDetalle[0].base)).toBe(27.5)
      expect(Number(oc.impuestosDetalle[0].importe)).toBe(4.4)

      // list + get
      const listRes = await (await fetch(`${base}/api/ordenes`, { headers: S })).json()
      expect(listRes.data.length).toBeGreaterThanOrEqual(1)
      const getRes = await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })
      expect(getRes.status).toBe(200)
      expect((await fetch(`${base}/api/ordenes`, { headers: apprS })).status).toBe(200)
      expect((await fetch(`${base}/api/ordenes/${orden.id}`, { headers: apprS })).status).toBe(200)
      expect(
        (
          await fetch(`${base}/api/ordenes`, {
            method: 'POST',
            headers: apprS,
            body: JSON.stringify({})
          })
        ).status
      ).toBe(403)

      // Colisión de folio simultánea desde otra solicitud: retry debe abrir tx nueva,
      // porque REPEATABLE-READ conserva snapshot antiguo dentro de la tx fallida.
      const retryTarget = await preparar(S)
      const folioCompetidor = await preparar(S)
      let folioColision
      const createOrdenOriginal = OrdenCompra.create.bind(OrdenCompra)
      const createSpy = jest
        .spyOn(OrdenCompra, 'create')
        .mockImplementationOnce(async (values, options) => {
          folioColision = values.folio
          await sequelize.query(
            `INSERT INTO ordenes_compra
            (folio, solicitud_id, proveedor_id, cotizacion_id, fecha_orden,
             subtotal, impuestos, retenciones, total, moneda, tipo_cambio_mxn,
             estado, elaborado_por, created_at, updated_at)
           VALUES
            (:folio, :solicitud, :proveedor, :cotizacion, :fecha,
             0, 0, 0, 0, 'MXN', 1, 'borrador', :usuario, NOW(), NOW())`,
            {
              replacements: {
                folio: values.folio,
                solicitud: folioCompetidor.sol.id,
                proveedor: folioCompetidor.cot.proveedor_id,
                cotizacion: folioCompetidor.cot.id,
                fecha: '2026-12-12',
                usuario: admin.id
              }
            }
          )
          return createOrdenOriginal(values, options)
        })
      try {
        const retriedOrder = await fetch(`${base}/api/ordenes`, {
          method: 'POST',
          headers: S,
          body: JSON.stringify({
            cotizacion_id: retryTarget.cot.id,
            fecha_orden: '2026-12-12',
            conceptos: [{ concepto_cotizacion_id: retryTarget.cot.conceptos[0].id, cantidad: 5 }]
          })
        })
        expect(retriedOrder.status).toBe(201)
        expect((await retriedOrder.json()).data.folio).not.toBe(folioColision)
      } finally {
        createSpy.mockRestore()
      }

      // ============ B) guards de creacion ============
      // quote no seleccionada: solicitud cotizable con quote en borrador
      const solB = await crearSolicitud(S, `libre ${suffix}`)
      const quoteLibreRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          solicitud_id: solB.id,
          proveedor_id: proveedor.id,
          condicion_pago_id: cond.id,
          fecha_cotizacion: '2026-12-10',
          conceptos: [
            {
              concepto_solicitud_id: solB.conceptos[0].id,
              descripcion: 'Libre',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 3,
              precio_unitario: 2
            }
          ]
        })
      })
      expect(quoteLibreRes.status).toBe(201)
      const quoteLibre = (await quoteLibreRes.json()).data
      const notSelected = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: quoteLibre.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: quoteLibre.conceptos[0].id, cantidad: 1 }]
        })
      })
      expect(notSelected.status).toBe(400)

      // vigencia vencida
      const { cot: cotVig } = await preparar(S, { fecha_vigencia: '2026-01-01' })
      const expired = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotVig.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotVig.conceptos[0].id, cantidad: 1 }]
        })
      })
      expect(expired.status).toBe(400)

      // segunda orden misma quote ->409 (unique cotizacion activa)
      const dupQuote = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-13',
          conceptos: [{ concepto_cotizacion_id: ccId, cantidad: 1 }]
        })
      })
      expect(dupQuote.status).toBe(409)

      // Quote distinta en la misma solicitud (fixture: vuelve a estado cotizable)
      await sequelize.query(
        `UPDATE solicitudes_compra SET estado = 'en_cotizacion' WHERE id = ${sol.id}`
      )
      const quoteCProv = await Proveedor.create({ razon_social: `Ord Prov C ${suffix}` })
      const quoteCRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          solicitud_id: sol.id,
          proveedor_id: quoteCProv.id,
          fecha_cotizacion: '2026-12-11',
          fecha_vigencia: '2026-12-31',
          dias_entrega: 5,
          condicion_pago_id: cond.id,
          conceptos: [
            {
              concepto_solicitud_id: sol.conceptos[0].id,
              descripcion: 'QuoteC',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 4,
              precio_unitario: 3
            }
          ]
        })
      })
      expect(quoteCRes.status).toBe(201)
      const quoteC = (await quoteCRes.json()).data
      const recibirC = await fetch(`${base}/api/cotizaciones/${quoteC.id}/recibir`, {
        method: 'POST',
        headers: S
      })
      expect(recibirC.status).toBe(200)

      // H: seleccionar quoteC intenta demotear quoteA (con orden activa) ->409 con 'orden'
      const reselect = await fetch(`${base}/api/cotizaciones/${quoteC.id}/seleccionar`, {
        method: 'POST',
        headers: S
      })
      expect(reselect.status).toBe(409)
      expect((await reselect.json()).message).toContain('orden')

      // Guard por solicitud: quoteA pasa a rechazada (libera el unique) y quoteC se
      // selecciona; crear orden con quoteC ->409 porque quoteA conserva orden activa
      await sequelize.query(`UPDATE cotizaciones SET estado = 'rechazada' WHERE id = ${cot.id}`)
      const selectC = await fetch(`${base}/api/cotizaciones/${quoteC.id}/seleccionar`, {
        method: 'POST',
        headers: S
      })
      expect(selectC.status).toBe(200)
      const segundaOrden = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: quoteC.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: quoteC.conceptos[0].id, cantidad: 1 }]
        })
      })
      expect(segundaOrden.status).toBe(409)

      // ============ C) conceptos ============
      // cita ajena/ inexistente →400
      const foreignCite = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotVig.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: 999999, cantidad: 1 }]
        })
      })
      expect(foreignCite.status).toBe(400)

      // cantidad > cotizada →400
      const { sol: solCap, cot: cotCap } = await preparar(S)
      const exceed = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotCap.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotCap.conceptos[0].id, cantidad: 11 }]
        })
      })
      expect(exceed.status).toBe(400)

      // precio alterado en payload ignorado (server copia de la quote)
      const { cot: cotPrice } = await preparar(S)
      const priceTamper = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotPrice.id,
          fecha_orden: '2026-12-12',
          conceptos: [
            {
              concepto_cotizacion_id: cotPrice.conceptos[0].id,
              cantidad: 2,
              precio_unitario: 999999
            }
          ]
        })
      })
      expect(priceTamper.status).toBe(201)
      const tampered = (await priceTamper.json()).data
      expect(Number(tampered.conceptos[0].precio_unitario)).toBe(5.5)
      expect(Number(tampered.subtotal)).toBe(11)
      expect(Number(tampered.impuestos)).toBe(1.76)

      // ============ D) prorrateo con retencion y cuota ============
      const { cot: cotRet } = await preparar(S, {}, [
        {
          codigo_impuesto: 'IVA16',
          tipo_impuesto: 'traslado',
          tipo_factor: 'tasa',
          tasa_cuota: 16,
          base: 55
        },
        {
          codigo_impuesto: 'ISR10',
          tipo_impuesto: 'retencion',
          tipo_factor: 'tasa',
          tasa_cuota: 10,
          base: 55
        }
      ])
      const retOrden = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotRet.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotRet.conceptos[0].id, cantidad: 5 }]
        })
      })
      expect(retOrden.status).toBe(201)
      const retData = (await retOrden.json()).data
      expect(Number(retData.subtotal)).toBe(27.5)
      expect(Number(retData.impuestos)).toBe(4.4)
      expect(Number(retData.retenciones)).toBe(2.75)
      expect(Number(retData.total)).toBe(29.15)

      const { cot: cotCuota } = await preparar(S, {}, [
        {
          codigo_impuesto: 'CUOTA5',
          tipo_impuesto: 'traslado',
          tipo_factor: 'cuota',
          tasa_cuota: 5,
          base: 55
        }
      ])
      const cuotaOrden = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotCuota.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotCuota.conceptos[0].id, cantidad: 5 }]
        })
      })
      expect(cuotaOrden.status).toBe(201)
      const cuotaData = (await cuotaOrden.json()).data
      // cuota importe = cantidad orden (5) * cuota (5) = 25 (misma semántica que factura)
      expect(Number(cuotaData.impuestos)).toBe(25)

      // exento
      const { cot: cotEx } = await preparar(S, {}, [
        {
          codigo_impuesto: 'EX',
          tipo_impuesto: 'traslado',
          tipo_factor: 'exento',
          tasa_cuota: null,
          base: 55
        }
      ])
      const exOrden = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotEx.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotEx.conceptos[0].id, cantidad: 5 }]
        })
      })
      expect(exOrden.status).toBe(201)
      expect(Number((await exOrden.json()).data.impuestos)).toBe(0)

      // ============ D2) money edge + cantidad + historial (review fixes) ============
      // half-case: cant0.25 × precio1.0002 → ROUND MySQL(0.25005,4) = 0.2501 (half-up)
      const { cot: cotEdge } = await preparar(S, {}, [], {
        precio_unitario: 1.0002,
        impuestos: []
      })
      const edgeOrden = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotEdge.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotEdge.conceptos[0].id, cantidad: 0.25 }]
        })
      })
      expect(edgeOrden.status).toBe(201)
      const edgeData = (await edgeOrden.json()).data
      expect(Number(edgeData.conceptos[0].total)).toBe(0.2501)
      expect(Number(edgeData.total)).toBe(0.2501)

      // cantidad con más de2 decimales ->400 (columna decimal12,2)
      const { cot: cotFrac } = await preparar(S)
      const fracOrden = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cotFrac.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cotFrac.conceptos[0].id, cantidad: 0.005 }]
        })
      })
      expect(fracOrden.status).toBe(400)

      // historial: la creación escribe el evento inicial (spec)
      expect(Array.isArray(edgeData.historial)).toBe(true)
      expect(edgeData.historial.length).toBeGreaterThanOrEqual(1)
      expect(edgeData.historial[0].estado_nuevo).toBe('borrador')

      // ============ E) cross-empresa ============
      const crossGet = await fetch(`${base}/api/ordenes/${orden.id}`, {
        headers: forS,
        redirect: 'manual'
      })
      expect(crossGet.status).toBe(403)
      const crossList = await (await fetch(`${base}/api/ordenes`, { headers: forS })).json()
      expect(crossList.data).toHaveLength(0)
      const crossCreate = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: forS,
        body: JSON.stringify({
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: ccId, cantidad: 1 }]
        })
      })
      expect(crossCreate.status).toBe(403)
      const limCreate = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: limS,
        body: JSON.stringify({
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: ccId, cantidad: 1 }]
        })
      })
      expect(limCreate.status).toBe(403)

      // ============ F) opciones-solicitudes ============
      const opsRes = await fetch(`${base}/api/ordenes/opciones-solicitudes`, { headers: S })
      expect(opsRes.status).toBe(200)
      const ops = (await opsRes.json()).data
      // excluye la solicitud con orden activa (sol) y la quoteLibre pendiente (solB sin seleccionar)
      expect(ops.some((o) => o.solicitud_id === sol.id)).toBe(false)
      expect(ops.some((o) => o.solicitud_id === solB.id)).toBe(false)
      // incluye solCap (seleccionada, sin orden)
      expect(ops.some((o) => o.solicitud_id === solCap.id)).toBe(true)
      const opsSol = ops.find((o) => o.solicitud_id === solCap.id)
      expect(opsSol.cotizacion.id).toBe(cotCap.id)
      expect(opsSol.cotizacion.moneda).toBe(cotCap.moneda)
      expect(opsSol.conceptos.length).toBeGreaterThanOrEqual(1)
      expect(opsSol.conceptos[0]).toHaveProperty('cantidad')
      expect(opsSol.conceptos[0]).toHaveProperty('precio_unitario')
      const limOps = await fetch(`${base}/api/ordenes/opciones-solicitudes`, { headers: limS })
      expect(limOps.status).toBe(403)
      // quote con fecha_vigencia vencida NO se ofrece (evita entradas muertas)
      expect(ops.some((o) => o.solicitud_id === cotVig.solicitud_id)).toBe(false)

      // ============ F2) orden directa sin cotizacion ============
      const solDirectaRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          requiere_cotizacion: false,
          proveedor_id: proveedor.id,
          metodo_pago: 'contado',
          moneda: 'MXN',
          condicion_pago_id: cond.id,
          tipo: 'material',
          temporada_id: temporada.id,
          descripcion: `Ord E2E Directa ${suffix}`,
          justificacion: 'Compra directa',
          fecha_solicitud: '2026-12-12',
          conceptos: [
            {
              descripcion: 'Directo',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 2,
              precio_estimado: 100,
              impuestos: [
                {
                  codigo_impuesto: 'IVA16',
                  tipo_impuesto: 'traslado',
                  tipo_factor: 'tasa',
                  tasa_cuota: 16
                }
              ]
            }
          ]
        })
      })
      expect(solDirectaRes.status).toBe(201)
      const solDirectaId = (await solDirectaRes.json()).data.id
      const aprobarDirecta = await fetch(`${base}/api/solicitudes/${solDirectaId}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprobarDirecta.status).toBe(200)
      const opsDirecta = (
        await (await fetch(`${base}/api/ordenes/opciones-solicitudes`, { headers: S })).json()
      ).data
      const opcionDirecta = opsDirecta.find((o) => o.solicitud_id === solDirectaId)
      expect(opcionDirecta).toBeTruthy()
      expect(opcionDirecta.es_directa).toBe(true)
      expect(opcionDirecta.temporada).toBe('2026-2027')
      expect(opcionDirecta.metodo_pago).toBe('contado')
      expect(opcionDirecta.condicion_pago).toBeTruthy()
      expect(opcionDirecta.conceptos[0].impuestosDetalle).toHaveLength(1)
      const ordenDirectaRes = await fetch(`${base}/api/ordenes/desde-solicitud`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({ solicitud_id: solDirectaId, fecha_orden: '2026-12-12' })
      })
      expect(ordenDirectaRes.status).toBe(201)
      const ordenDirecta = (await ordenDirectaRes.json()).data
      expect(ordenDirecta.cotizacion_id).toBeTruthy()
      expect(Number(ordenDirecta.total)).toBe(232)
      expect(ordenDirecta.condicion_pago_id).toBe(cond.id)
      const aprobarOrdenDirecta = await fetch(
        `${base}/api/ordenes/${ordenDirecta.id}/aprobaciones/1/decidir`,
        { method: 'POST', headers: S, body: JSON.stringify({ estado: 'aprobada' }) }
      )
      expect(aprobarOrdenDirecta.status).toBe(200)
      expect((await aprobarOrdenDirecta.json()).data.estado).toBe('generada')
      const ordenDirecta2 = await fetch(`${base}/api/ordenes/desde-solicitud`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({ solicitud_id: solDirectaId, fecha_orden: '2026-12-12' })
      })
      expect(ordenDirecta2.status).toBe(409)

      // search por folio
      const searchRes = await (
        await fetch(`${base}/api/ordenes?search=${encodeURIComponent(edgeData.folio)}`, {
          headers: S
        })
      ).json()
      expect(searchRes.data.some((r) => r.id === edgeData.id)).toBe(true)

      // ============ G) aprobadores-opciones ============
      // sinPermisoAprob tiene ordenes:gestionar en empresa → candidatos excluidos si no tienen aprobar
      const apReq = await fetch(
        `${base}/api/ordenes/aprobadores-opciones?empresa_id=${empresa.id}`,
        {
          headers: S
        }
      )
      expect(apReq.status).toBe(200)
      const candidatos = (await apReq.json()).data
      expect(candidatos.some((u) => u.id === sinPermisoAprob.id)).toBe(false)
      expect(candidatos.some((u) => u.id === admin.id)).toBe(true)
      // inactivo excluido
      await sinPermisoAprob.update({ activo: false })
      const apTras = await (
        await fetch(`${base}/api/ordenes/aprobadores-opciones?empresa_id=${empresa.id}`, {
          headers: S
        })
      ).json()
      expect(apTras.data.some((u) => u.id === sinPermisoAprob.id)).toBe(false)
      await sinPermisoAprob.update({ activo: true })
      // otra empresa →403
      const crossAp = await fetch(
        `${base}/api/ordenes/aprobadores-opciones?empresa_id=${empresaB.id}`,
        { headers: S, redirect: 'manual' }
      )
      expect(crossAp.status).toBe(403)
      // sin empresa_id →400
      const noEmp = await fetch(`${base}/api/ordenes/aprobadores-opciones`, {
        headers: S,
        redirect: 'manual'
      })
      expect(noEmp.status).toBe(400)
      // caller sin permiso →403
      const limAp = await fetch(
        `${base}/api/ordenes/aprobadores-opciones?empresa_id=${empresa.id}`,
        { headers: limS, redirect: 'manual' }
      )
      expect(limAp.status).toBe(403)

      // ============ H) quote con orden activa ============
      // quoteC ya está seleccionada: re-seleccionarla ->409 (estado fuera de borrador/recibida)
      const reselect2 = await fetch(`${base}/api/cotizaciones/${quoteC.id}/seleccionar`, {
        method: 'POST',
        headers: S
      })
      expect(reselect2.status).toBe(409)

      // ============ I) PATCH/DELETE borrador ============
      const patchRes = await fetch(`${base}/api/ordenes/${orden.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({ fecha_entrega: '2026-12-20' })
      })
      expect(patchRes.status).toBe(200)
      const patchCon = await fetch(`${base}/api/ordenes/${orden.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({
          conceptos: [{ concepto_cotizacion_id: ccId, cantidad: 3 }]
        })
      })
      expect(patchCon.status).toBe(200)
      const patchData = (await patchCon.json()).data
      expect(Number(patchData.conceptos[0].cantidad)).toBe(3)
      // totales recalculados: base=ROUND(55*3/10,4)=16.5; importe=ROUND(16.5*16/100,4)=2.64
      expect(Number(patchData.subtotal)).toBe(16.5)
      expect(Number(patchData.impuestos)).toBe(2.64)
      expect(Number(patchData.total)).toBe(19.14)

      const delRes = await fetch(`${base}/api/ordenes/${orden.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(delRes.status).toBe(200)
      const goneRes = await fetch(`${base}/api/ordenes/${orden.id}`, {
        headers: S,
        redirect: 'manual'
      })
      expect(goneRes.status).toBe(404)
    } finally {
      server.close()
    }
  })

  it('handles approvals, transitions and budget commitment', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresa = await Empresa.create({ nombre: `Ord Emp A4 ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `A4${suffix % 10000}`,
      nombre: `Ord Centro A4 ${suffix}`
    })
    const unidad = await UnidadMedida.create({
      codigo: `ORDA4${suffix % 1000000}`,
      nombre: `Unidad A4 ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Ord Prod A4 ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      // Sin control de inventario: la recepción de este flujo no postea stock (ver inventarioHttp)
      controla_inventario: false
    })
    const proveedor = await Proveedor.create({ razon_social: `Ord Prov A4 ${suffix}` })
    const [temporada] = await Temporada.findOrCreate({
      where: { temporada: '2026-2027' },
      defaults: { temporada: '2026-2027', activo: true }
    })
    const [cond] = await CondicionPago.findOrCreate({ where: { nombre: 'Ord Cond Términos' } })

    const PERMS = [
      'ordenes:gestionar',
      'ordenes:aprobar',
      'recepciones:gestionar',
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar',
      'presupuestos:gestionar'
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

    const admin = await makeUser('ord-a4-admin', PERMS, [empresa.id])
    const apr1 = await makeUser('ord-a4-apr1', PERMS, [empresa.id])
    const otorgado = await makeUser('ord-a4-otro', ['ordenes:aprobar'], [empresa.id])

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

    // Solicitud aprobada + quote seleccionada (reserva55 =10×5.5×1 al aprobar)
    const preparar = async (S) => {
      const solRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          tipo: 'material',
          temporada_id: temporada.id,
          descripcion: `Ord E2E a4 ${suffix}`,
          justificacion: 'aprobaciones test',
          fecha_solicitud: '2026-12-10',
          conceptos: [
            {
              descripcion: 'Renglon A4',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_estimado: 5.5
            }
          ]
        })
      })
      expect(solRes.status).toBe(201)
      const sol = (await solRes.json()).data
      expect(
        (
          await fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, {
            method: 'POST',
            headers: S
          })
        ).status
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
              descripcion: 'Cot A4',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_unitario: 5.5,
              impuestos: [
                {
                  codigo_impuesto: 'IVA16',
                  tipo_impuesto: 'traslado',
                  tipo_factor: 'tasa',
                  tasa_cuota: 16,
                  base: 55
                }
              ]
            }
          ]
        })
      })
      expect(cotRes.status).toBe(201)
      const cot = (await cotRes.json()).data
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cot.id}/recibir`, {
            method: 'POST',
            headers: S
          })
        ).status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
            method: 'POST',
            headers: S
          })
        ).status
      ).toBe(200)

      const ordenRes = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cot.conceptos[0].id, cantidad: 10 }]
        })
      })
      expect(ordenRes.status).toBe(201)
      return { sol, orden: (await ordenRes.json()).data }
    }

    const asignar = async (S, ordenId, aprobadores) => {
      const res = await fetch(`${base}/api/ordenes/${ordenId}/aprobadores`, {
        method: 'PUT',
        headers: S,
        body: JSON.stringify({ aprobadores })
      })
      return res
    }

    try {
      const S = await login(admin)
      const S1 = await login(apr1)
      const SOtro = await login(otorgado)

      // Presupuesto monto60: reserva55 deja disponible5 < compromiso31.9 (excede)
      const presuRes = await fetch(`${base}/api/presupuestos`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          anio: 2026,
          mes: 12,
          monto_asignado: 60
        })
      })
      expect(presuRes.status).toBe(201)
      const presu = (await presuRes.json()).data

      const { sol, orden } = await preparar(S)

      // ============ asignación de aprobadores ============
      // niveles inválidos ->400
      const nivel0 = await asignar(S, orden.id, [{ aprobador_id: admin.id, nivel: 0 }])
      expect(nivel0.status).toBe(400)
      const hueco = await asignar(S, orden.id, [
        { aprobador_id: admin.id, nivel: 1 },
        { aprobador_id: apr1.id, nivel: 3 }
      ])
      expect(hueco.status).toBe(400)
      // aprobador sin permiso ->400
      const sinPermiso = await makeUser('ord-a4-np', ['ordenes:gestionar'], [empresa.id])
      const sinPermisoRes = await asignar(S, orden.id, [{ aprobador_id: sinPermiso.id, nivel: 1 }])
      expect(sinPermisoRes.status).toBe(400)
      // aprobador de otra empresa ->400
      const empresaB = await Empresa.create({ nombre: `Ord Emp A4B ${suffix}` })
      const externo = await makeUser('ord-a4-ext', ['ordenes:aprobar'], [empresaB.id])
      const externoRes = await asignar(S, orden.id, [{ aprobador_id: externo.id, nivel: 1 }])
      expect(externoRes.status).toBe(400)

      // asignación válida ->200,2 niveles pendientes
      const ok = await asignar(S, orden.id, [
        { aprobador_id: admin.id, nivel: 1 },
        { aprobador_id: apr1.id, nivel: 2 }
      ])
      expect(ok.status).toBe(200)
      const det = (await ok.json()).data
      expect(det.aprobaciones).toHaveLength(2)
      expect(det.aprobaciones.every((a) => a.estado === 'pendiente')).toBe(true)

      // ============ enviar a aprobación ============
      const enviar = await fetch(`${base}/api/ordenes/${orden.id}/enviar-aprobacion`, {
        method: 'POST',
        headers: S
      })
      expect(enviar.status).toBe(200)
      expect((await enviar.json()).data.estado).toBe('pendiente_aprobacion')

      // enviar dos veces ->409
      const enviarOtra = await fetch(`${base}/api/ordenes/${orden.id}/enviar-aprobacion`, {
        method: 'POST',
        headers: S
      })
      expect(enviarOtra.status).toBe(409)

      // ============ decisiones ============
      // nivel2 primero ->409
      const primero2 = await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/2/decidir`, {
        method: 'POST',
        headers: S1,
        body: JSON.stringify({ estado: 'aprobada' })
      })
      expect(primero2.status).toBe(409)
      // actor no asignado (con permiso) ->403
      const wrongActor = await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
        method: 'POST',
        headers: SOtro,
        body: JSON.stringify({ estado: 'aprobada' })
      })
      expect(wrongActor.status).toBe(403)
      // apr1 (asignado al nivel2) decide el nivel1 ->403 (identidad: no es su nivel)
      const apr1EnNivel1 = await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
        method: 'POST',
        headers: S1,
        body: JSON.stringify({ estado: 'aprobada' })
      })
      expect(apr1EnNivel1.status).toBe(403)

      // rechazo sin comentario ->400; con comentario -> orden rechazada (en la2ª orden)
      const rechSinComentario = await fetch(
        `${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`,
        {
          method: 'POST',
          headers: S,
          body: JSON.stringify({ estado: 'rechazada' })
        }
      )
      expect(rechSinComentario.status).toBe(400)

      // ============ generación: excedente primero (presupuesto monto60) ============
      const nivel1 = await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({ estado: 'aprobada' })
      })
      expect(nivel1.status).toBe(200)

      const excede = await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/2/decidir`, {
        method: 'POST',
        headers: S1,
        body: JSON.stringify({ estado: 'aprobada' })
      })
      expect(excede.status).toBe(400)
      // rollback: orden sigue pendiente, nivel2 pendiente, reserva intacta
      const trasExcede = (
        await (await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })).json()
      ).data
      expect(trasExcede.estado).toBe('pendiente_aprobacion')
      expect(trasExcede.aprobaciones[1].estado).toBe('pendiente')
      const [[reservado]] = await sequelize.query(
        `SELECT monto_reservado FROM presupuestos_centro_costo WHERE id = ${presu.id}`
      )
      expect(Number(reservado.monto_reservado)).toBe(55)

      // ampliar presupuesto y reintentar con concurrencia (exactamente una genera)
      const ampliar = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({ monto_asignado: 1000 })
      })
      expect(ampliar.status).toBe(200)

      const [dec1, dec2] = await Promise.all([
        fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/2/decidir`, {
          method: 'POST',
          headers: S1,
          body: JSON.stringify({ estado: 'aprobada' })
        }),
        fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/2/decidir`, {
          method: 'POST',
          headers: S1,
          body: JSON.stringify({ estado: 'aprobada' })
        })
      ])
      const genStatuses = [dec1.status, dec2.status].sort()
      expect(genStatuses.filter((s) => s === 200)).toHaveLength(1)
      // el perdedor debe ser409 (nunca500/400)
      expect(genStatuses[0] === 200 ? genStatuses[1] : genStatuses[0]).toBe(409)

      // movimientos: liberación55 + compromiso31.9 (una sola vez)
      const [[libCount]] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM movimientos_presupuesto WHERE entidad = 'solicitud' AND entidad_id = ${sol.id} AND tipo = 'liberacion_reserva'`
      )
      expect(Number(libCount.n)).toBe(1)
      const [[compCount]] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM movimientos_presupuesto WHERE orden_compra_id = ${orden.id} AND tipo = 'comprometido'`
      )
      expect(Number(compCount.n)).toBe(1)
      const [[lib]] = await sequelize.query(
        `SELECT monto FROM movimientos_presupuesto WHERE entidad = 'solicitud' AND entidad_id = ${sol.id} AND tipo = 'liberacion_reserva'`
      )
      expect(Number(lib.monto)).toBe(55)
      const [[comp]] = await sequelize.query(
        `SELECT monto FROM movimientos_presupuesto WHERE orden_compra_id = ${orden.id} AND tipo = 'comprometido'`
      )
      expect(Number(comp.monto)).toBe(63.8)
      const [[presuTras]] = await sequelize.query(
        `SELECT monto_reservado, monto_comprometido FROM presupuestos_centro_costo WHERE id = ${presu.id}`
      )
      expect(Number(presuTras.monto_reservado)).toBe(0)
      expect(Number(presuTras.monto_comprometido)).toBe(63.8)

      // solicitud encadenada
      const solTras = (
        await (await fetch(`${base}/api/solicitudes/${sol.id}`, { headers: S })).json()
      ).data
      expect(solTras.estado).toBe('orden_generada')

      // ============ enviar / completar ============
      // enviar-proveedor: generada + proveedor sin correo ->400 (antes de tocar SMTP)
      const envSinCorreo = await fetch(`${base}/api/ordenes/${orden.id}/enviar-proveedor`, {
        method: 'POST',
        headers: S
      })
      expect(envSinCorreo.status).toBe(400)
      const enviarGen = await fetch(`${base}/api/ordenes/${orden.id}/enviar`, {
        method: 'POST',
        headers: S
      })
      expect(enviarGen.status).toBe(200)
      const solEnviada = (
        await (await fetch(`${base}/api/solicitudes/${sol.id}`, { headers: S })).json()
      ).data
      expect(solEnviada.estado).toBe('enviada_proveedor')

      // guard de recepciones (módulo recepciones): sin cantidades recibidas ->400
      const sinRecibir = await fetch(`${base}/api/ordenes/${orden.id}/completar`, {
        method: 'POST',
        headers: S
      })
      expect(sinRecibir.status).toBe(400)
      expect((await sinRecibir.json()).message).toContain(
        'La orden no tiene todas las cantidades recibidas'
      )
      expect(
        (await (await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })).json()).data.estado
      ).toBe('enviada')

      // recepción total (todas las cantidades) -> completar procede
      const detPre = (await (await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })).json())
        .data
      const rcRes = await fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: orden.id,
          fecha_recepcion: '2026-12-11',
          conceptos: detPre.conceptos.map((c) => ({
            concepto_orden_id: c.id,
            cantidad_recibida: Number(c.cantidad)
          }))
        })
      })
      expect(rcRes.status).toBe(201)
      expect((await rcRes.json()).data.estado).toBe('completa')

      const completar = await fetch(`${base}/api/ordenes/${orden.id}/completar`, {
        method: 'POST',
        headers: S
      })
      expect(completar.status).toBe(200)
      const solCompletada = (
        await (await fetch(`${base}/api/solicitudes/${sol.id}`, { headers: S })).json()
      ).data
      expect(solCompletada.estado).toBe('completada')

      // ============ cancelar / delete ============
      // cancelar en borrador
      const { orden: ordenB } = await preparar(S)
      const cancelarB = await fetch(`${base}/api/ordenes/${ordenB.id}/cancelar`, {
        method: 'POST',
        headers: S
      })
      expect(cancelarB.status).toBe(200)
      expect((await cancelarB.json()).data.estado).toBe('cancelada')
      const delB = await fetch(`${base}/api/ordenes/${ordenB.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(delB.status).toBe(409) // ya cancelada (estado != borrador)

      // enviar + cancelar desde pendiente
      const { orden: ordenC } = await preparar(S)
      await asignar(S, ordenC.id, [{ aprobador_id: admin.id, nivel: 1 }])
      const enviarC = await fetch(`${base}/api/ordenes/${ordenC.id}/enviar-aprobacion`, {
        method: 'POST',
        headers: S
      })
      expect(enviarC.status).toBe(200)
      const cancelarC = await fetch(`${base}/api/ordenes/${ordenC.id}/cancelar`, {
        method: 'POST',
        headers: S
      })
      expect(cancelarC.status).toBe(200)

      // delete en borrador puro ->200
      const { orden: ordenD } = await preparar(S)
      const delD = await fetch(`${base}/api/ordenes/${ordenD.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(delD.status).toBe(200)
      const goneD = await fetch(`${base}/api/ordenes/${ordenD.id}`, {
        headers: S,
        redirect: 'manual'
      })
      expect(goneD.status).toBe(404)
    } finally {
      server.close()
    }
  })
})
