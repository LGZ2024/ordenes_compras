import { afterAll, describe, expect, it } from '@jest/globals'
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
import { proveedoresRouter } from '../modules/catalogs/routes/proveedores.routes.js'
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
import { Temporada } from '../models/temporadas.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { ConceptoSolicitud } from '../models/conceptos_solicituds.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { Cotizacion } from '../models/cotizaciones.js'
import { ProveedorProducto } from '../models/proveedor_productos.js'
import { CondicionPago } from '../models/condiciones_pago.js'
import { Moneda } from '../models/monedas.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('cotizaciones HTTP', () => {
  afterAll(() =>
    cleanupFixtures([
      'cot-emp-',
      'cot-admin-',
      'cot-user-',
      'cot-sel-',
      'cot-lim-',
      'cot-for-',
      'Cot Emp ',
      'Cot E2E ',
      'Cot Prov ',
      'Cot Prod ',
      'COTU'
    ])
  )

  it('covers math derivation, state machine, selection and opciones', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresaA = await Empresa.create({ nombre: `Cot Emp A ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Cot Emp B ${suffix}` })
    const centroA = await CentroCosto.create({
      empresa_id: empresaA.id,
      clave: `CT${suffix % 10000}`,
      nombre: `Centro Cot ${suffix}`
    })
    const centroB = await CentroCosto.create({
      empresa_id: empresaB.id,
      clave: `CB${suffix % 10000}`,
      nombre: `Centro Cot B ${suffix}`
    })
    for (const [empresaId, centroId] of [
      [empresaA.id, centroA.id],
      [empresaB.id, centroB.id]
    ]) {
      await PresupuestoCentroCosto.create({
        empresa_id: empresaId,
        centro_costo_id: centroId,
        anio: 2026,
        mes: 0,
        grupo: '',
        monto_asignado: 10000000
      })
    }
    const proveedor = await Proveedor.create({ razon_social: `Cot Prov ${suffix}` })
    let provN = 0
    const nuevoProveedor = () => Proveedor.create({ razon_social: `Cot Prov ${suffix} ${++provN}` })
    const unidad = await UnidadMedida.create({
      codigo: `COTU${suffix % 10000000}`,
      nombre: `Unidad Cot ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresaA.id,
      nombre: `Cot Prod ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id
    })
    const [temporada] = await Temporada.findOrCreate({
      where: { temporada: '2026-2027' },
      defaults: { temporada: '2026-2027', activo: true }
    })
    await ProveedorProducto.create({
      proveedor_id: proveedor.id,
      producto_id: producto.id,
      precio_unitario: 5.5,
      moneda: 'MXN'
    })
    const [cond] = await CondicionPago.findOrCreate({ where: { nombre: 'Cot Cond Términos' } })

    const ALL15 = [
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

    const admin = await makeUser('cot-admin', ALL15, [empresaA.id])
    const cotizador = await makeUser('cot-user', ['cotizaciones:gestionar'], [empresaA.id])
    const seleccionador = await makeUser('cot-sel', ['cotizaciones:seleccionar'], [empresaA.id])
    const limited = await makeUser('cot-lim', [])
    const foreign = await makeUser('cot-for', ['cotizaciones:gestionar'], [empresaB.id])

    const solicitudA = await SolicitudCompra.create({
      folio: `SOL-COT-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: admin.id,
      empresa_id: empresaA.id,
      centro_costo_id: centroA.id,
      tipo: 'material',
      descripcion: `Cot E2E solicitud ${suffix}`,
      justificacion: 'cotizacion test',
      estado: 'aprobada'
    })
    const solicitudPendiente = await SolicitudCompra.create({
      folio: `SOL-COT-P-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: admin.id,
      empresa_id: empresaA.id,
      centro_costo_id: centroA.id,
      tipo: 'material',
      descripcion: `Cot E2E pendiente ${suffix}`,
      justificacion: 'cotizacion test',
      estado: 'pendiente_revision'
    })
    const solicitudB = await SolicitudCompra.create({
      folio: `SOL-COT-B-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: foreign.id,
      empresa_id: empresaB.id,
      centro_costo_id: centroB.id,
      tipo: 'material',
      descripcion: `Cot E2E otra ${suffix}`,
      justificacion: 'cotizacion test',
      estado: 'aprobada'
    })
    const solicitudOps = await SolicitudCompra.create({
      folio: `SOL-COT-O-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: admin.id,
      empresa_id: empresaA.id,
      centro_costo_id: centroA.id,
      tipo: 'material',
      descripcion: `Cot E2E ops ${suffix}`,
      justificacion: 'cotizacion test',
      estado: 'aprobada'
    })
    const opsConcepto = await ConceptoSolicitud.create({
      solicitud_id: solicitudOps.id,
      tipo_concepto: 'producto',
      producto_id: producto.id,
      descripcion: 'Renglón ops',
      cantidad: 10,
      unidad_medida_id: unidad.id,
      precio_estimado: 10
    })
    const ownConceptoA = await ConceptoSolicitud.create({
      solicitud_id: solicitudA.id,
      tipo_concepto: 'producto',
      producto_id: producto.id,
      descripcion: 'Renglón A',
      cantidad: 5,
      unidad_medida_id: unidad.id,
      precio_estimado: 10
    })
    const ownConceptoGrande = await ConceptoSolicitud.create({
      solicitud_id: solicitudA.id,
      tipo_concepto: 'producto',
      producto_id: producto.id,
      descripcion: 'Renglón grande',
      cantidad: 10,
      unidad_medida_id: unidad.id,
      precio_estimado: 10
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/cotizaciones', cotizacionesRouter)
    app.use('/api/proveedores', proveedoresRouter)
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

    const buildCreate = (overrides = {}) => {
      const { concepto_solicitud_id: citaForzada, ...resto } = overrides
      return JSON.stringify({
        solicitud_id: solicitudA.id,
        proveedor_id: proveedor.id,
        fecha_cotizacion: '2026-12-10',
        fecha_vigencia: '2026-12-31',
        dias_entrega: 5,
        condicion_pago_id: cond.id,
        conceptos: [
          {
            concepto_solicitud_id: citaForzada ?? ownConceptoGrande.id,
            descripcion: 'Tornillería',
            tipo_concepto: 'producto',
            producto_id: producto.id,
            unidad_medida_id: unidad.id,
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
        ],
        ...resto
      })
    }

    try {
      const adminS = await login(admin)
      const cotS = await login(cotizador)
      const selS = await login(seleccionador)
      const limS = await login(limited)
      const forS = await login(foreign)

      // 1) permission matrix
      expect((await fetch(`${base}/api/cotizaciones`, { headers: limS.headers })).status).toBe(403)
      expect((await fetch(`${base}/api/cotizaciones`, { headers: cotS.headers })).status).toBe(200)
      expect((await fetch(`${base}/api/cotizaciones`, { headers: selS.headers })).status).toBe(200)

      // 2) create derives totals (client bogus totals ignored) + solicitud -> en_cotizacion
      const created = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ total: 999999, subtotal: 1 })
      })
      expect(created.status).toBe(201)
      const cot = (await created.json()).data
      expect(
        (await fetch(`${base}/api/cotizaciones/${cot.id}`, { headers: selS.headers })).status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/cotizaciones`, {
            method: 'POST',
            headers: selS.headers,
            body: JSON.stringify({})
          })
        ).status
      ).toBe(403)
      expect(Number(cot.conceptos[0].total)).toBe(63.8)
      expect(Number(cot.conceptos[0].precio_unitario)).toBe(5.5)
      const linkCot = await ProveedorProducto.findOne({
        where: { proveedor_id: proveedor.id, producto_id: producto.id }
      })
      expect(linkCot).toBeTruthy()
      expect(Number(linkCot.precio_unitario)).toBe(5.5)
      expect(linkCot.moneda).toBe(cot.moneda)
      // Inmutabilidad: cambiar decimales del catálogo no afecta la cotización ya creada
      const monedaMxn = await Moneda.findByPk('MXN')
      const decAntes = monedaMxn.decimales
      expect(cot.decimales_moneda).toBe(decAntes)
      monedaMxn.decimales = decAntes === 3 ? 4 : 3
      await monedaMxn.save()
      const cotTrasCambio = (
        await (await fetch(`${base}/api/cotizaciones/${cot.id}`, { headers: cotS.headers })).json()
      ).data
      expect(cotTrasCambio.decimales_moneda).toBe(decAntes)
      monedaMxn.decimales = decAntes
      await monedaMxn.save()
      expect(cot.conceptos[0].unidadMedida.id).toBe(unidad.id)
      expect(Number(cot.conceptos[0].impuestosDetalle[0].importe)).toBe(8.8)

      // 2a2) segunda cotización mismo par solicitud+proveedor ->409
      const dup = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ descripcion: 'Duplicada' })
      })
      expect(dup.status).toBe(409)
      expect((await dup.json()).message).toContain('ya tiene una cotización')
      await ProveedorProducto.update(
        { precio_unitario: 20 },
        { where: { proveedor_id: proveedor.id, producto_id: producto.id } }
      )
      const cotAfterPriceUpdate = await (
        await fetch(`${base}/api/cotizaciones/${cot.id}`, { headers: cotS.headers })
      ).json()
      expect(Number(cotAfterPriceUpdate.data.conceptos[0].precio_unitario)).toBe(5.5)
      expect(Number(cot.subtotal)).toBe(55)
      expect(Number(cot.impuestos)).toBe(8.8)
      expect(Number(cot.total)).toBe(63.8)
      expect(cot.estado).toBe('borrador')
      const solAfter = await (
        await fetch(`${base}/api/cotizaciones/${cot.id}`, { headers: cotS.headers })
      ).json()
      expect(solAfter.data.solicitud.estado).toBe('en_cotizacion')

      // 2b) retenciones derivadas aparte: total = subtotal + impuestos - retenciones
      const retRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          proveedor_id: (await nuevoProveedor()).id,
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoGrande.id,
              descripcion: 'Honorarios',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_unitario: 5.5,
              impuestos: [
                {
                  codigo_impuesto: 'ISR10',
                  tipo_impuesto: 'retencion',
                  tipo_factor: 'tasa',
                  tasa_cuota: 10,
                  base: 55
                }
              ]
            }
          ]
        })
      })
      expect(retRes.status).toBe(201)
      const cotRet = (await retRes.json()).data
      expect(Number(cotRet.subtotal)).toBe(55)
      expect(Number(cotRet.impuestos)).toBe(0)
      expect(Number(cotRet.retenciones)).toBe(5.5)
      expect(Number(cotRet.total)).toBe(49.5)
      expect(Number(cotRet.conceptos[0].impuestos)).toBe(0)
      expect(Number(cotRet.conceptos[0].retenciones)).toBe(5.5)
      expect(Number(cotRet.conceptos[0].total)).toBe(49.5)
      expect(Number(cotRet.conceptos[0].impuestosDetalle[0].importe)).toBe(5.5)

      // exento: importe0 con tasa null (gap M19)
      const exentoRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          proveedor_id: (await nuevoProveedor()).id,
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoGrande.id,
              descripcion: 'Exento',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_unitario: 10,
              impuestos: [
                {
                  codigo_impuesto: 'EX',
                  tipo_impuesto: 'traslado',
                  tipo_factor: 'exento',
                  tasa_cuota: null,
                  base: 10
                }
              ]
            }
          ]
        })
      })
      expect(exentoRes.status).toBe(201)
      const cotExento = (await exentoRes.json()).data
      expect(Number(cotExento.conceptos[0].impuestosDetalle[0].importe)).toBe(0)
      expect(Number(cotExento.impuestos)).toBe(0)
      expect(Number(cotExento.total)).toBe(10)

      // 2c) cuota: importe = ROUND(base_derivada × tasa, 4); base del cliente ignorada (I10+I11)
      const cuotaRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          proveedor_id: (await nuevoProveedor()).id,
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoGrande.id,
              descripcion: 'Cuota unitaria',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 2,
              precio_unitario: 10,
              impuestos: [
                {
                  codigo_impuesto: 'CUOTA5',
                  tipo_impuesto: 'traslado',
                  tipo_factor: 'cuota',
                  tasa_cuota: 5,
                  base: 999
                }
              ]
            }
          ]
        })
      })
      expect(cuotaRes.status).toBe(201)
      const cotCuota = (await cuotaRes.json()).data
      expect(Number(cotCuota.conceptos[0].impuestosDetalle[0].base)).toBe(20)
      // Cuota = cantidad (2) * cuota (5) = 10, misma semántica que factura
      expect(Number(cotCuota.conceptos[0].impuestosDetalle[0].importe)).toBe(10)
      expect(Number(cotCuota.impuestos)).toBe(10)
      expect(Number(cotCuota.total)).toBe(30)

      // 2d) tasa con base client-side manipulada (0) → server rederiva (I11)
      const baseRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          proveedor_id: (await nuevoProveedor()).id,
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoGrande.id,
              descripcion: 'Base falsa',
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
                  base: 0
                }
              ]
            }
          ]
        })
      })
      expect(baseRes.status).toBe(201)
      const cotBase = (await baseRes.json()).data
      expect(Number(cotBase.conceptos[0].impuestosDetalle[0].base)).toBe(55)
      expect(Number(cotBase.conceptos[0].impuestosDetalle[0].importe)).toBe(8.8)

      // 2e) concepto_solicitud_id: ajeno a la solicitud →400; cantidad > solicitud →400 (I12)
      const foreignCite = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          conceptos: [
            {
              concepto_solicitud_id: opsConcepto.id,
              descripcion: 'Ajeno',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_unitario: 10
            }
          ]
        })
      })
      expect(foreignCite.status).toBe(400)
      const exceedCite = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoA.id,
              descripcion: 'Excede',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_unitario: 10
            }
          ]
        })
      })
      expect(exceedCite.status).toBe(400)

      // 2f) producto citado distinto al renglón ->400 (opción B)
      const productoAlt = await Producto.create({
        empresa_id: empresaA.id,
        nombre: `Cot Prod Alt ${suffix}`,
        clasificacion: 'P',
        unidad_medida_id: unidad.id
      })
      const wrongProduct = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoA.id,
              descripcion: 'X',
              tipo_concepto: 'producto',
              producto_id: productoAlt.id,
              cantidad: 1,
              precio_unitario: 1
            }
          ]
        })
      })
      expect(wrongProduct.status).toBe(400)
      expect((await wrongProduct.json()).message).toContain('coincidir')

      // 2g) concepto sin cita ->400 (cita obligatoria)
      const sinCita = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          conceptos: [
            {
              descripcion: 'Libre',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_unitario: 1
            }
          ]
        })
      })
      expect(sinCita.status).toBe(400)
      expect((await sinCita.json()).message).toContain('citar un renglón')

      // 2f) update MXN→extranjera sin tasa en Monedas →400 (I17)
      const monedaUsd = await Moneda.findByPk('USD')
      const tasaPrevia = monedaUsd?.tipo_cambio_mxn ?? null
      if (monedaUsd) {
        monedaUsd.tipo_cambio_mxn = null
        await monedaUsd.save()
      }
      const usdTc = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({ moneda: 'USD' })
      })
      expect(usdTc.status).toBe(400)
      if (monedaUsd) {
        monedaUsd.tipo_cambio_mxn = tasaPrevia
        await monedaUsd.save()
      }

      // M10c: recibir (borrador->recibida) con guards
      const cotRRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          proveedor_id: (await nuevoProveedor()).id,
          fecha_vigencia: null,
          dias_entrega: null,
          condicion_pago_id: cond.id
        })
      })
      expect(cotRRes.status).toBe(201)
      const cotR = (await cotRRes.json()).data
      // sin términos comerciales ->400
      const recibirIncompleta = await fetch(`${base}/api/cotizaciones/${cotR.id}/recibir`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(recibirIncompleta.status).toBe(400)
      expect((await recibirIncompleta.json()).message).toContain('términos')
      const termsRes = await fetch(`${base}/api/cotizaciones/${cotR.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({
          fecha_vigencia: '2026-12-31',
          dias_entrega: 5,
          condicion_pago_id: cond.id
        })
      })
      expect(termsRes.status).toBe(200)
      const recibir = await fetch(`${base}/api/cotizaciones/${cotR.id}/recibir`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(recibir.status).toBe(200)
      expect((await recibir.json()).data.estado).toBe('recibida')
      const recibirOtra = await fetch(`${base}/api/cotizaciones/${cotR.id}/recibir`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(recibirOtra.status).toBe(409)

      // M19a (creación temprana: la solicitud aún está cotizable)
      const cotHRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ proveedor_id: (await nuevoProveedor()).id })
      })
      expect(cotHRes.status).toBe(201)
      const cotH = (await cotHRes.json()).data

      // M12c: proveedor inactivo ->400
      const provOff = await Proveedor.create({ razon_social: `Cot Prov Off ${suffix}` })
      await provOff.update({ activo: false })
      const cotProvOff = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ proveedor_id: provOff.id })
      })
      expect(cotProvOff.status).toBe(400)

      // M15c: zod — fecha con formato invalido y numero vacio ->400
      const badDate = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({ fecha_cotizacion: 'no-fecha' })
      })
      expect(badDate.status).toBe(400)
      const emptyNumero = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({ numero_cotizacion: '' })
      })
      expect(emptyNumero.status).toBe(400)

      // 3) invalid impuesto combo -> 400
      const badImp = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          conceptos: [
            {
              descripcion: 'X',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_unitario: 10,
              impuestos: [
                { codigo_impuesto: 'IVA', tipo_impuesto: 'traslado', tipo_factor: 'tasa', base: 10 }
              ]
            }
          ]
        })
      })
      expect(badImp.status).toBe(400)

      // pendiente_revision solicitud -> 400; cross-empresa -> 403
      const pend = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ solicitud_id: solicitudPendiente.id })
      })
      expect(pend.status).toBe(400)
      const cross = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ solicitud_id: solicitudB.id })
      })
      expect(cross.status).toBe(403)

      // 4) valid PATCH in borrador
      const patchOk = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({ numero_cotizacion: 'PATCH-OK' })
      })
      expect(patchOk.status).toBe(200)
      expect((await patchOk.json()).data.numero_cotizacion).toBe('PATCH-OK')

      // M19b: PATCH con conceptos recalcula totales server-side (base derivada)
      const patchConceptos = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({
          conceptos: [
            {
              concepto_solicitud_id: ownConceptoGrande.id,
              descripcion: 'Tornillería',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 2,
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
      expect(patchConceptos.status).toBe(200)
      const patchData = (await patchConceptos.json()).data
      expect(Number(patchData.subtotal)).toBe(11)
      expect(Number(patchData.impuestos)).toBe(1.76)
      expect(Number(patchData.total)).toBe(12.76)

      // 5) selection flow: second quote, select without perm ->403, with perm demotes previous
      const cot2Res = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ proveedor_id: (await nuevoProveedor()).id })
      })
      expect(cot2Res.status).toBe(201)
      const cot2 = (await cot2Res.json()).data
      const recibirCot2 = await fetch(`${base}/api/cotizaciones/${cot2.id}/recibir`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(recibirCot2.status).toBe(200)

      const selNoPerm = await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(selNoPerm.status).toBe(403)

      // seleccionar exige recibida: desde borrador ->409
      const selBorrador = await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(selBorrador.status).toBe(409)

      const recibirSel = await fetch(`${base}/api/cotizaciones/${cot.id}/recibir`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(recibirSel.status).toBe(200)

      const sel1 = await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(sel1.status).toBe(200)
      expect((await sel1.json()).data.estado).toBe('seleccionada')
      const solSel = await (
        await fetch(`${base}/api/cotizaciones/${cot.id}`, { headers: cotS.headers })
      ).json()
      expect(solSel.data.solicitud.estado).toBe('proveedor_seleccionado')

      const sel2 = await fetch(`${base}/api/cotizaciones/${cot2.id}/seleccionar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(sel2.status).toBe(200)
      const afterDemote = await (
        await fetch(`${base}/api/cotizaciones/${cot.id}`, { headers: cotS.headers })
      ).json()
      expect(afterDemote.data.estado).toBe('rechazada')
      // demote escribe historial (I16)
      expect(
        (afterDemote.data.historial || []).some(
          (h) => h.estado_anterior === 'seleccionada' && h.estado_nuevo === 'rechazada'
        )
      ).toBe(true)

      // guards outside borrador (cot now rechazada)
      const patchAfter = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'PATCH',
        headers: cotS.headers,
        body: JSON.stringify({ numero_cotizacion: 'X' })
      })
      expect(patchAfter.status).toBe(409)
      const delAfter = await fetch(`${base}/api/cotizaciones/${cot.id}`, {
        method: 'DELETE',
        headers: cotS.headers
      })
      expect(delAfter.status).toBe(409)

      const selAgain = await fetch(`${base}/api/cotizaciones/${cot2.id}/seleccionar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(selAgain.status).toBe(409)

      const rech = await fetch(`${base}/api/cotizaciones/${cot.id}/rechazar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(rech.status).toBe(409)

      // M19a: rechazar happy (cotH creado en borrador arriba)
      const rechHappy = await fetch(`${base}/api/cotizaciones/${cotH.id}/rechazar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(rechHappy.status).toBe(200)
      expect((await rechHappy.json()).data.estado).toBe('rechazada')

      // 6) opciones: cotizaciones-only user reads both, only assigned empresas' solicitudes
      const solOps = await (
        await fetch(`${base}/api/solicitudes/opciones`, { headers: cotS.headers })
      ).json()
      expect(solOps.data.length).toBeGreaterThanOrEqual(1)
      expect(solOps.data.some((s) => s.id === solicitudOps.id)).toBe(true)
      expect(solOps.data[0].conceptos.length).toBeGreaterThanOrEqual(1)
      // M18: opciones traen el vínculo de catálogo para el prefill
      expect(solOps.data[0].conceptos[0]).toHaveProperty('tipo_concepto')
      expect(solOps.data[0].conceptos[0]).toHaveProperty('producto_id')
      expect(solOps.data.some((s) => s.id === solicitudB.id)).toBe(false)
      const provOps = await (
        await fetch(`${base}/api/proveedores/opciones`, { headers: cotS.headers })
      ).json()
      expect(provOps.data.length).toBeGreaterThanOrEqual(1)
      expect(Object.keys(provOps.data[0]).sort()).toEqual([
        'id',
        'nombre_comercial',
        'razon_social'
      ])

      // foreign user: solicitudes of empresa A absent
      const forOps = await (
        await fetch(`${base}/api/solicitudes/opciones`, { headers: forS.headers })
      ).json()
      expect(forOps.data.some((s) => s.id === solicitudA.id)).toBe(false)

      // admin also works
      expect((await fetch(`${base}/api/cotizaciones`, { headers: adminS.headers })).status).toBe(
        200
      )

      // I13: sin re-seleccionar cuando la solicitud salió del flujo de cotización
      const cotOpsRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({ solicitud_id: solicitudOps.id, concepto_solicitud_id: opsConcepto.id })
      })
      expect(cotOpsRes.status).toBe(201)
      const cotOps = (await cotOpsRes.json()).data
      await SolicitudCompra.update({ estado: 'orden_generada' }, { where: { id: solicitudOps.id } })
      const recibirOps = await fetch(`${base}/api/cotizaciones/${cotOps.id}/recibir`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(recibirOps.status).toBe(200)
      const selectBlocked = await fetch(`${base}/api/cotizaciones/${cotOps.id}/seleccionar`, {
        method: 'POST',
        headers: selS.headers
      })
      expect(selectBlocked.status).toBe(409)

      // T1c: quote mutations re-read estado bajo lock ->409 (stale race)
      const raceSolRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: adminS.headers,
        body: JSON.stringify({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          tipo: 'material',
          temporada_id: temporada.id,
          descripcion: `Cot E2E race ${suffix}`,
          justificacion: 'race lock test',
          fecha_solicitud: '2026-12-10',
          conceptos: [
            {
              descripcion: 'Renglon race',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              precio_estimado: 10
            }
          ]
        })
      })
      expect(raceSolRes.status).toBe(201)
      const raceSolData = (await raceSolRes.json()).data
      const raceId = raceSolData.id
      const raceConceptoId = raceSolData.conceptos[0].id
      const raceApr = await fetch(`${base}/api/solicitudes/${raceId}/aprobar`, {
        method: 'POST',
        headers: adminS.headers
      })
      expect(raceApr.status).toBe(200)

      const raceQuotes = []
      for (let i = 0; i < 5; i++) {
        const raceProv = await Proveedor.create({
          razon_social: `Cot Prov RACE ${i} ${suffix}`
        })
        const qr = await fetch(`${base}/api/cotizaciones`, {
          method: 'POST',
          headers: cotS.headers,
          body: buildCreate({
            solicitud_id: raceId,
            proveedor_id: raceProv.id,
            concepto_solicitud_id: raceConceptoId,
            numero_cotizacion: `RACE-${i}`
          })
        })
        expect(qr.status).toBe(201)
        raceQuotes.push((await qr.json()).data.id)
      }

      const raceQuote = async (quoteId, nuevoEstado, hacer) => {
        const lockTx = await sequelize.transaction()
        await Cotizacion.findByPk(quoteId, {
          transaction: lockTx,
          lock: lockTx.LOCK.UPDATE
        })
        const pending = hacer()
        await new Promise((resolve) => setTimeout(resolve, 300))
        await sequelize.query(
          `UPDATE cotizaciones SET estado = '${nuevoEstado}' WHERE id = ${quoteId}`,
          { transaction: lockTx }
        )
        await lockTx.commit()
        expect((await pending).status).toBe(409)
      }

      // update: pasa a recibida mientras el PATCH vuela
      await raceQuote(raceQuotes[0], 'recibida', () =>
        fetch(`${base}/api/cotizaciones/${raceQuotes[0]}`, {
          method: 'PATCH',
          headers: cotS.headers,
          body: JSON.stringify({ numero_cotizacion: 'STALE' })
        })
      )
      // delete
      await raceQuote(raceQuotes[1], 'recibida', () =>
        fetch(`${base}/api/cotizaciones/${raceQuotes[1]}`, {
          method: 'DELETE',
          headers: cotS.headers
        })
      )
      // recibir
      await raceQuote(raceQuotes[2], 'recibida', () =>
        fetch(`${base}/api/cotizaciones/${raceQuotes[2]}/recibir`, {
          method: 'POST',
          headers: cotS.headers
        })
      )
      // rechazar (estado 'seleccionada' está fuera de borrador|recibida)
      await raceQuote(raceQuotes[3], 'seleccionada', () =>
        fetch(`${base}/api/cotizaciones/${raceQuotes[3]}/rechazar`, {
          method: 'POST',
          headers: selS.headers
        })
      )
      // recibir antes de seleccionar (seleccionar exige recibida)
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${raceQuotes[4]}/recibir`, {
            method: 'POST',
            headers: cotS.headers
          })
        ).status
      ).toBe(200)
      // seleccionar
      await raceQuote(raceQuotes[4], 'rechazada', () =>
        fetch(`${base}/api/cotizaciones/${raceQuotes[4]}/seleccionar`, {
          method: 'POST',
          headers: selS.headers
        })
      )

      // T1d: create racing request rejection ->409 (no cotizacion persistida)
      const lockSol = await sequelize.transaction()
      await SolicitudCompra.findByPk(raceId, {
        transaction: lockSol,
        lock: lockSol.LOCK.UPDATE
      })
      const createPending = fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          solicitud_id: raceId,
          concepto_solicitud_id: raceConceptoId,
          numero_cotizacion: 'RACE-CREATE'
        })
      })
      await new Promise((resolve) => setTimeout(resolve, 300))
      await sequelize.query(
        `UPDATE solicitudes_compra SET estado = 'rechazada' WHERE id = ${raceId}`,
        { transaction: lockSol }
      )
      await lockSol.commit()
      expect((await createPending).status).toBe(409)
      expect(
        await (async () => {
          const list = await (
            await fetch(`${base}/api/cotizaciones?search=RACE-CREATE`, { headers: cotS.headers })
          ).json()
          return list.data.length
        })()
      ).toBe(0)

      // Versionado: nueva version desde recibida copia conceptos/impuestos
      const solVersion = await SolicitudCompra.create({
        folio: `SOL-COT-V${suffix}`,
        fecha_solicitud: '2026-12-10',
        solicitante_id: admin.id,
        empresa_id: empresaA.id,
        centro_costo_id: centroA.id,
        tipo: 'material',
        descripcion: `Cot E2E version ${suffix}`,
        justificacion: 'cotizacion test',
        estado: 'aprobada'
      })
      const conceptoVersion = await ConceptoSolicitud.create({
        solicitud_id: solVersion.id,
        tipo_concepto: 'producto',
        producto_id: producto.id,
        descripcion: 'Renglón versión',
        cantidad: 10,
        unidad_medida_id: unidad.id,
        precio_estimado: 10
      })
      const cotVersionadaRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: cotS.headers,
        body: buildCreate({
          solicitud_id: solVersion.id,
          concepto_solicitud_id: conceptoVersion.id,
          numero_cotizacion: 'VER-1'
        })
      })
      expect(cotVersionadaRes.status).toBe(201)
      const cotV1 = (await cotVersionadaRes.json()).data
      // desde borrador no se puede versionar
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cotV1.id}/nueva-version`, {
            method: 'POST',
            headers: cotS.headers
          })
        ).status
      ).toBe(409)
      // recibir -> nueva versión OK (copia fiel)
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cotV1.id}/recibir`, {
            method: 'POST',
            headers: cotS.headers
          })
        ).status
      ).toBe(200)
      const v2Res = await fetch(`${base}/api/cotizaciones/${cotV1.id}/nueva-version`, {
        method: 'POST',
        headers: cotS.headers
      })
      expect(v2Res.status).toBe(201)
      const cotV2 = (await v2Res.json()).data
      expect(cotV2.numero_version).toBe(2)
      expect(cotV2.cotizacion_anterior_id).toBe(cotV1.id)
      expect(cotV2.estado).toBe('borrador')
      expect(cotV2.conceptos).toHaveLength(1)
      expect(cotV2.conceptos[0].impuestosDetalle).toHaveLength(1)
      expect(Number(cotV2.total)).toBe(Number(cotV1.total))
      // segunda hija desde la misma padre -> 409
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cotV1.id}/nueva-version`, {
            method: 'POST',
            headers: cotS.headers
          })
        ).status
      ).toBe(409)
      // borrar cotización con hijo -> 409 (v2 sigue borrador pero con... v1 recibida ya no borrable por estado;
      // v2 borrador sin hijo sí se puede seguir el flujo normal)
      const delV2 = await fetch(`${base}/api/cotizaciones/${cotV2.id}`, {
        method: 'DELETE',
        headers: cotS.headers
      })
      expect(delV2.status).toBe(200)
    } finally {
      server.close()
    }
  })
})
