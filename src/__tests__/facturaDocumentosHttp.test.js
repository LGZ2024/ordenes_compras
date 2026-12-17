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
import { facturasRouter } from '../modules/compras/routes/facturas.routes.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { Proveedor } from '../models/proveedores.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'
import { paths } from '../config/paths.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

const UUID_A = 'AAAAAAAA-1111-4111-8111-111111111111'
const UUID_B = 'BBBBBBBB-2222-4222-8222-222222222222'
const UUID_C = 'cccccccc-3333-4333-8333-333333333333'

describeDb('factura documentos HTTP', () => {
  const dirsSubidos = []

  afterAll(async () => {
    try {
      for (const id of dirsSubidos) {
        const dir = join(paths.uploads, 'facturas', String(id))
        // Windows: el handle de descarga puede seguir abierto unos segundos; reintentar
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
      await cleanupFixtures(['adj-', 'Adj Emp ', 'Adj Prov '])
    }
  }, 60000)

  it('subir PDF/XML opcional, validar UUID, descargar y eliminar', async () => {
    setupAssociations()
    const suffix = Date.now()
    let folioSeq = 0

    const empresa = await Empresa.create({ nombre: `Adj Emp ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Adj Emp B ${suffix}` })
    const proveedor = await Proveedor.create({ razon_social: `Adj Prov ${suffix}` })

    const crearFactura = async ({
      estado = 'borrador',
      uuid_cfdi = null,
      empresaId = empresa.id
    }) => {
      folioSeq += 1
      const factura = await FacturaProveedor.create({
        empresa_id: empresaId,
        proveedor_id: proveedor.id,
        serie: `PAGX${suffix % 100000}`,
        folio: `D${folioSeq}`,
        uuid_cfdi,
        fecha_emision: '2026-12-10',
        fecha_vencimiento: '2027-01-10',
        moneda: 'MXN',
        tipo_cambio_mxn: 1,
        subtotal: 80,
        impuestos: 0,
        retenciones: 0,
        total: 80,
        estado
      })
      dirsSubidos.push(factura.id)
      return factura
    }

    const fPdf = await crearFactura({})
    const fAprobada = await crearFactura({ estado: 'aprobada', uuid_cfdi: UUID_A })
    const fSinUuid = await crearFactura({})
    const fCancelada = await crearFactura({ estado: 'cancelada' })
    const fAjena = await crearFactura({ empresaId: empresaB.id })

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

    const admin = await makeUser('adj-ges', ['facturas:gestionar'], [empresa.id])
    const limited = await makeUser('adj-lim', [], [empresa.id])
    const foraneo = await makeUser('adj-for', ['facturas:gestionar'], [empresaB.id])

    const app = express()
    app.use(cookieParser())
    // Modo temp-files como prod (server.mjs): el contenido NO viene en memoria
    app.use(fileUpload({ useTempFiles: true, tempFileDir: join(paths.root, 'tmp') }))
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/facturas', facturasRouter)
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

    const subir = async (facturaId, headers, nombre, contenido, tipoMime) => {
      const form = new FormData()
      form.append('archivo', new Blob([contenido], { type: tipoMime }), nombre)
      const h = { ...headers }
      delete h['Content-Type']
      return fetch(`${base}/api/facturas/${facturaId}/documentos`, {
        method: 'POST',
        headers: h,
        body: form
      })
    }
    const pdfBytes = Buffer.from('%PDF-1.4 fake-pdf-bytes')
    const xmlDe = (uuid) =>
      `<?xml version="1.0" encoding="UTF-8"?><Comprobante UUID="${uuid}" Total="80"/>`

    try {
      const S = await login(admin)
      const limS = await login(limited)
      const forS = await login(foraneo)

      // subir PDF OK (sin XML: opcional, no se exige)
      const pdfRes = await subir(fPdf.id, S, 'factura.pdf', pdfBytes, 'application/pdf')
      expect(pdfRes.status).toBe(201)
      const pdfDoc = (await pdfRes.json()).data
      expect(pdfDoc.tipo).toBe('pdf')
      expect(pdfDoc.nombre_original).toBe('factura.pdf')
      expect(pdfDoc.ruta_relativa).toBeUndefined()

      // descargar PDF: contenido + disposition inline
      const descarga = await fetch(
        `${base}/api/facturas/${fPdf.id}/documentos/${pdfDoc.id}/descargar`,
        { headers: S }
      )
      expect(descarga.status).toBe(200)
      expect(descarga.headers.get('content-disposition')).toContain('inline')
      expect(Buffer.from(await descarga.arrayBuffer()).toString('utf8')).toContain('%PDF-1.4')

      // detalle incluye documentos sin ruta
      const detalle = await (await fetch(`${base}/api/facturas/${fPdf.id}`, { headers: S })).json()
      expect(detalle.data.documentos).toHaveLength(1)
      expect(detalle.data.documentos[0].ruta_relativa).toBeUndefined()

      // sin permiso / empresa ajena
      expect((await subir(fPdf.id, limS, 'x.pdf', pdfBytes, 'application/pdf')).status).toBe(403)
      expect((await subir(fPdf.id, forS, 'x.pdf', pdfBytes, 'application/pdf')).status).toBe(403)
      expect((await subir(fAjena.id, S, 'x.pdf', pdfBytes, 'application/pdf')).status).toBe(403)
      expect(
        (
          await fetch(`${base}/api/facturas/${fAjena.id}/documentos/${pdfDoc.id}/descargar`, {
            headers: S
          })
        ).status
      ).toBe(403)

      // texto plano disfrazado de pdf -> 400 por contenido
      expect(
        (await subir(fPdf.id, S, 'fake.pdf', Buffer.from('hola texto'), 'application/pdf')).status
      ).toBe(400)

      // imagen en factura -> 400 (solo PDF/XML fiscal; imagen sí va en orden/pago)
      const pngBytes = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=',
        'base64'
      )
      expect((await subir(fPdf.id, S, 'foto.png', pngBytes, 'image/png')).status).toBe(400)

      // path traversal en nombre: se guarda saneado, ruta servidor
      const trav = await subir(fPdf.id, S, '../../evil.pdf', pdfBytes, 'application/pdf')
      expect(trav.status).toBe(201)
      expect((await trav.json()).data.nombre_original).toBe('evil.pdf')

      // XML match contra uuid capturado
      const xmlOk = await subir(fAprobada.id, S, 'cfdi.xml', xmlDe(UUID_A), 'text/xml')
      expect(xmlOk.status).toBe(201)
      expect((await xmlOk.json()).data.tipo).toBe('xml')
      // XML mismatch -> 400 y no queda documento nuevo
      const xmlMal = await subir(fAprobada.id, S, 'cfdi.xml', xmlDe(UUID_B), 'text/xml')
      expect(xmlMal.status).toBe(400)
      const detAprobada = await (
        await fetch(`${base}/api/facturas/${fAprobada.id}`, { headers: S })
      ).json()
      expect(detAprobada.data.documentos).toHaveLength(1)

      // XML rellena uuid vacio (normalizado mayusculas)
      const xmlRellena = await subir(fSinUuid.id, S, 'cfdi.xml', xmlDe(UUID_C), 'text/xml')
      expect(xmlRellena.status).toBe(201)
      const detSinUuid = await (
        await fetch(`${base}/api/facturas/${fSinUuid.id}`, { headers: S })
      ).json()
      expect(detSinUuid.data.uuid_cfdi).toBe(UUID_C.toUpperCase())

      // cancelada no acepta adjuntos
      expect((await subir(fCancelada.id, S, 'x.pdf', pdfBytes, 'application/pdf')).status).toBe(409)

      // eliminar: aprobada 409, borrador 200 y descarga posterior 404
      const xmlDocId = detAprobada.data.documentos[0].id
      const delAprobada = await fetch(
        `${base}/api/facturas/${fAprobada.id}/documentos/${xmlDocId}`,
        { method: 'DELETE', headers: S }
      )
      expect(delAprobada.status).toBe(409)
      const delBorrador = await fetch(`${base}/api/facturas/${fPdf.id}/documentos/${pdfDoc.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(delBorrador.status).toBe(200)
      const descargaBorrada = await fetch(
        `${base}/api/facturas/${fPdf.id}/documentos/${pdfDoc.id}/descargar`,
        { headers: S }
      )
      expect(descargaBorrada.status).toBe(404)
    } finally {
      server.closeIdleConnections?.()
      await new Promise((resolve) => server.close(resolve))
    }
  })
})
