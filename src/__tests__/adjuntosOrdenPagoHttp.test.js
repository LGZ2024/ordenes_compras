import { afterAll, describe, expect, it } from '@jest/globals'
import { rmSync } from 'node:fs'
import { join } from 'node:path'
import express from 'express'
import cookieParser from 'cookie-parser'
import fileUpload from 'express-fileupload'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { ordenesRouter } from '../modules/compras/routes/ordenes.routes.js'
import { pagosRouter } from '../modules/compras/routes/pagos.routes.js'
import { metodosPagoRouter } from '../modules/catalogs/routes/metodosPago.routes.js'
import { paths } from '../config/paths.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Proveedor } from '../models/proveedores.js'
import { Moneda } from '../models/monedas.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { Cotizacion } from '../models/cotizaciones.js'
import { OrdenCompra } from '../models/ordenes_compra.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('adjuntos orden y pago HTTP', () => {
  const dirsSubidos = []

  afterAll(async () => {
    try {
      for (const [carpeta, id] of dirsSubidos) {
        const dir = join(paths.uploads, carpeta, String(id))
        for (let intento = 0; intento < 20; intento += 1) {
          try {
            rmSync(dir, { recursive: true, force: true })
            break
          } catch (error) {
            if (intento === 19) throw error
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400)
          }
        }
      }
    } finally {
      await cleanupFixtures(['adjord-', 'AdjOrd Emp ', 'AdjOrd Prov ', 'AdjOrd sol '])
    }
  }, 60000)

  it('subir/descargar/eliminar en orden y pago con reglas de estado', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresa = await Empresa.create({ nombre: `AdjOrd Emp ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `AdjOrd Emp B ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `AOC${suffix % 10000}`,
      nombre: `AdjOrd Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const proveedor = await Proveedor.create({ razon_social: `AdjOrd Prov ${suffix}` })
    await Moneda.findOrCreate({ where: { codigo: 'MXN' }, defaults: { nombre: 'Peso mexicano' } })

    const makeUser = async (nombre, permisos, empresaIds) => {
      const rol = await Rol.create({ nombre: `${nombre}-rol-${suffix}` })
      for (const p of permisos) {
        const [permiso] = await Permiso.findOrCreate({ where: { nombre: p } })
        await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
      }
      const usuario = await Usuario.create({
        nombre_completo: nombre,
        usuario: `${nombre}-${suffix}`,
        password: 'Secret123!',
        rol_id: rol.id
      })
      for (const empresa_id of empresaIds) {
        await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id })
      }
      return usuario
    }

    const admin = await makeUser(
      'adjord-admin',
      ['ordenes:gestionar', 'pagos:gestionar'],
      [empresa.id]
    )
    const limited = await makeUser('adjord-lim', [], [empresa.id])
    const foraneo = await makeUser('adjord-for', ['ordenes:gestionar'], [empresaB.id])

    const crearOrden = async (estado, folioExtra) => {
      const solicitud = await SolicitudCompra.create({
        folio: `SOLADJ${folioExtra}${suffix}`,
        fecha_solicitud: '2026-12-10',
        solicitante_id: admin.id,
        empresa_id: empresa.id,
        centro_costo_id: centro.id,
        tipo: 'material',
        descripcion: `AdjOrd sol ${folioExtra} ${suffix}`,
        justificacion: 'adjuntos test'
      })
      const cotizacion = await Cotizacion.create({
        solicitud_id: solicitud.id,
        proveedor_id: proveedor.id,
        fecha_cotizacion: '2026-12-10',
        moneda: 'MXN',
        tipo_cambio_mxn: 1,
        subtotal: 0,
        impuestos: 0,
        retenciones: 0,
        total: 0,
        estado: 'borrador',
        created_by: admin.id
      })
      const orden = await OrdenCompra.create({
        folio: `OCADJ${folioExtra}${suffix % 100000}`,
        solicitud_id: solicitud.id,
        proveedor_id: proveedor.id,
        cotizacion_id: cotizacion.id,
        fecha_orden: '2026-12-12',
        subtotal: 0,
        impuestos: 0,
        retenciones: 0,
        total: 0,
        moneda: 'MXN',
        tipo_cambio_mxn: 1,
        estado,
        elaborado_por: admin.id,
        created_by: admin.id
      })
      dirsSubidos.push(['ordenes', orden.id])
      return orden
    }
    const ordenEnviada = await crearOrden('enviada', 'E')
    const ordenBorrador = await crearOrden('borrador', 'B')
    const ordenCancelada = await crearOrden('cancelada', 'C')

    const factura = await FacturaProveedor.create({
      empresa_id: empresa.id,
      proveedor_id: proveedor.id,
      serie: `PAGX${suffix % 100000}`,
      folio: `A1`,
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2027-01-10',
      moneda: 'MXN',
      tipo_cambio_mxn: 1,
      subtotal: 100,
      impuestos: 0,
      retenciones: 0,
      total: 100,
      estado: 'aprobada'
    })

    const app = express()
    app.use(cookieParser())
    // Modo temp-files como prod (server.mjs): el contenido NO viene en memoria
    app.use(fileUpload({ useTempFiles: true, tempFileDir: join(paths.root, 'tmp') }))
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/ordenes', ordenesRouter)
    app.use('/api/pagos', pagosRouter)
    app.use('/api/metodos-pago', metodosPagoRouter)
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

    const subir = async (ruta, headers, nombre, contenido) => {
      const form = new FormData()
      form.append('archivo', new Blob([contenido], { type: 'application/pdf' }), nombre)
      const h = { ...headers }
      delete h['Content-Type']
      return fetch(`${base}${ruta}`, { method: 'POST', headers: h, body: form })
    }
    const pdfBytes = Buffer.from('%PDF-1.4 adjunto-orden-pago')
    const post = (path, headers, body) =>
      fetch(`${base}${path}`, { method: 'POST', headers, body: JSON.stringify(body ?? {}) })

    try {
      const S = await login(admin)
      const limS = await login(limited)
      const forS = await login(foraneo)

      // --- Orden: subir en enviada, descargar, detalle incluye documentos ---
      const subOrden = await subir(
        `/api/ordenes/${ordenEnviada.id}/documentos`,
        S,
        'orden.pdf',
        pdfBytes
      )
      expect(subOrden.status).toBe(201)
      const docOrden = (await subOrden.json()).data
      expect(docOrden.tipo).toBe('pdf')
      expect(docOrden.ruta_relativa).toBeUndefined()

      const descargaOrden = await fetch(
        `${base}/api/ordenes/${ordenEnviada.id}/documentos/${docOrden.id}/descargar`,
        { headers: S }
      )
      expect(descargaOrden.status).toBe(200)
      expect(Buffer.from(await descargaOrden.arrayBuffer()).toString('utf8')).toContain('%PDF-1.4')

      const detalleOrden = await (
        await fetch(`${base}/api/ordenes/${ordenEnviada.id}`, { headers: S })
      ).json()
      expect(detalleOrden.data.documentos).toHaveLength(1)

      // imagen (escaneo/captura) sí en orden como documento de soporte
      const pngBytes = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=',
        'base64'
      )
      const subImagen = await subir(
        `/api/ordenes/${ordenEnviada.id}/documentos`,
        S,
        'captura.png',
        pngBytes
      )
      expect(subImagen.status).toBe(201)
      expect((await subImagen.json()).data.tipo).toBe('imagen')

      // delete en no-borrador -> 409; upload en cancelada -> 409; permisos -> 403
      const delEnviada = await fetch(
        `${base}/api/ordenes/${ordenEnviada.id}/documentos/${docOrden.id}`,
        { method: 'DELETE', headers: S }
      )
      expect(delEnviada.status).toBe(409)
      expect(
        (await subir(`/api/ordenes/${ordenCancelada.id}/documentos`, S, 'x.pdf', pdfBytes)).status
      ).toBe(409)
      expect(
        (await subir(`/api/ordenes/${ordenEnviada.id}/documentos`, limS, 'x.pdf', pdfBytes)).status
      ).toBe(403)
      expect(
        (
          await fetch(
            `${base}/api/ordenes/${ordenEnviada.id}/documentos/${docOrden.id}/descargar`,
            {
              headers: forS
            }
          )
        ).status
      ).toBe(403)

      // delete en borrador -> 200 y descarga posterior 404
      const subBorrador = await subir(
        `/api/ordenes/${ordenBorrador.id}/documentos`,
        S,
        'borrador.pdf',
        pdfBytes
      )
      expect(subBorrador.status).toBe(201)
      const docBorrador = (await subBorrador.json()).data
      const delBorrador = await fetch(
        `${base}/api/ordenes/${ordenBorrador.id}/documentos/${docBorrador.id}`,
        { method: 'DELETE', headers: S }
      )
      expect(delBorrador.status).toBe(200)
      expect(
        (
          await fetch(
            `${base}/api/ordenes/${ordenBorrador.id}/documentos/${docBorrador.id}/descargar`,
            {
              headers: S
            }
          )
        ).status
      ).toBe(404)

      // --- Pago: flujo completo y comprobante en procesado ---
      const metodosPago = (
        await (await fetch(`${base}/api/metodos-pago/opciones`, { headers: S })).json()
      ).data
      const pagoRes = await post('/api/pagos', S, {
        empresa_id: empresa.id,
        proveedor_id: proveedor.id,
        fecha_pago: '2026-12-15',
        monto: 100,
        metodo_pago_id: metodosPago[0].id,
        referencia_bancaria: 'REF-ADJ'
      })
      expect(pagoRes.status).toBe(201)
      const pago = (await pagoRes.json()).data
      dirsSubidos.push(['pagos', pago.id])

      const subPagoBorrador = await subir(
        `/api/pagos/${pago.id}/documentos`,
        S,
        'previo.pdf',
        pdfBytes
      )
      expect(subPagoBorrador.status).toBe(201)

      const apl = await post(`/api/pagos/${pago.id}/aplicar`, S, {
        factura_id: factura.id,
        monto_aplicado: 100
      })
      expect(apl.status).toBe(201)
      const proc = await post(`/api/pagos/${pago.id}/procesar`, S)
      expect(proc.status).toBe(200)

      // comprobante en procesado OK; detalle incluye documentos; delete procesado 409
      const subComprobante = await subir(
        `/api/pagos/${pago.id}/documentos`,
        S,
        'comprobante.pdf',
        pdfBytes
      )
      expect(subComprobante.status).toBe(201)
      const docComprobante = (await subComprobante.json()).data
      const detallePago = await (await fetch(`${base}/api/pagos/${pago.id}`, { headers: S })).json()
      expect(detallePago.data.documentos.length).toBe(2)
      const delProcesado = await fetch(
        `${base}/api/pagos/${pago.id}/documentos/${docComprobante.id}`,
        {
          method: 'DELETE',
          headers: S
        }
      )
      // en procesado: sin motivo -> 400; con motivo -> 200 (queda en historial)
      expect(delProcesado.status).toBe(400)
      const delProcesadoOk = await fetch(
        `${base}/api/pagos/${pago.id}/documentos/${docComprobante.id}`,
        {
          method: 'DELETE',
          headers: { ...S, 'Content-Type': 'application/json' },
          body: JSON.stringify({ motivo: 'comprobante duplicado' })
        }
      )
      expect(delProcesadoOk.status).toBe(200)
      const detalleTrasDel = await (
        await fetch(`${base}/api/pagos/${pago.id}`, { headers: S })
      ).json()
      expect(detalleTrasDel.data.documentos.length).toBe(1)
      expect(
        (await subir(`/api/pagos/${pago.id}/documentos`, limS, 'x.pdf', pdfBytes)).status
      ).toBe(403)
    } finally {
      server.closeIdleConnections?.()
      await new Promise((resolve) => server.close(resolve))
    }
  })
})
