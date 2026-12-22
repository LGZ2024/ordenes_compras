import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'
import { randomUUID } from 'node:crypto'
import express from 'express'
import cookieParser from 'cookie-parser'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { solicitudesRouter } from '../modules/compras/routes/solicitudes.routes.js'
import { cotizacionesRouter } from '../modules/compras/routes/cotizaciones.routes.js'
import { presupuestosRouter } from '../modules/compras/routes/presupuestos.routes.js'
import { ordenesRouter } from '../modules/compras/routes/ordenes.routes.js'
import { recepcionesRouter } from '../modules/compras/routes/recepciones.routes.js'
import { facturasRouter } from '../modules/compras/routes/facturas.routes.js'
import { crearFixtureFacturas } from '../modules/compras/tests/helpers/facturasFixture.js'
import { calcularLinea, calcularTotales } from '../modules/compras/services/facturas.calc.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'
import { ConceptoFactura } from '../models/conceptos_factura.js'
import { ConceptoFacturaImpuesto } from '../models/conceptos_factura_impuestos.js'
import { HistorialEstado } from '../models/historial_estados.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { MovimientoPresupuesto } from '../models/movimientos_presupuesto.js'
import { OrdenCompra } from '../models/ordenes_compra.js'
import { Proveedor } from '../models/proveedores.js'
import { RegimenFiscal } from '../models/regimenes_fiscales.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('facturas HTTP', () => {
  let fixture
  let otraFixture
  let borradorFixture
  let parcialFixture
  let server
  let base
  let principalId
  let folioSeq = 0

  beforeAll(async () => {
    fixture = await crearFixtureFacturas()
    otraFixture = await crearFixtureFacturas()
    borradorFixture = await crearFixtureFacturas({ estadoOrden: 'borrador' })
    parcialFixture = await crearFixtureFacturas({ cantidadRecibida: 5 })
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
    app.use('/api/facturas', facturasRouter)
    app.use(errorHandler)
    server = app.listen(0)
    base = `http://127.0.0.1:${server.address().port}`
  })

  afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
    await cleanupFixtures(['fac-'])
  }, 60000)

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

  const req = async (method, path, headers, body) => {
    const res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    return { status: res.status, body: await res.json() }
  }

  const folioUnico = () => {
    folioSeq += 1
    return `fac${String(folioSeq).padStart(4, '0')}${fixture.suffix.slice(-4)}`
  }

  const payloadBase = (folio, extra = {}) => ({
    empresa_id: fixture.empresa.id,
    proveedor_id: fixture.proveedor.id,
    orden_compra_id: fixture.orden.id,
    serie: 'FAC',
    folio,
    fecha_emision: '2026-12-10',
    fecha_vencimiento: '2026-12-20',
    conceptos: [
      {
        concepto_orden_id: fixture.conceptoOrden.id,
        cantidad: 2,
        precio_unitario: 100
      },
      {
        concepto_orden_id: fixture.conceptoOrden2.id,
        cantidad: 1,
        precio_unitario: 50
      }
    ],
    ...extra
  })

  const crear = async (headers, folio = folioUnico(), extra = {}) =>
    req('POST', '/api/facturas', headers, payloadBase(folio, extra))

  it('crea factura en borrador con conceptos, impuestos y totales calculados', async () => {
    const regimenFisica = await RegimenFiscal.findOne({
      where: { codigo: '612', tipo_persona: 'fisica' }
    })
    const regimenMoral = await RegimenFiscal.findOne({
      where: { codigo: '601', tipo_persona: 'moral' }
    })
    expect(regimenFisica).toBeTruthy()
    expect(regimenMoral).toBeTruthy()
    fixture.proveedor.regimen_fiscal_id = regimenFisica.id
    await fixture.proveedor.save()
    fixture.empresa.regimen_fiscal_id = regimenMoral.id
    await fixture.empresa.save()
    const headers = await login(fixture.usuarioGestion)
    const folio = `F${fixture.suffix.slice(-6)}`
    const res = await crear(headers, folio)
    expect(res.status).toBe(201)
    const factura = res.body.data
    principalId = factura.id
    expect(factura.estado).toBe('borrador')
    expect(factura.moneda).toBe('MXN')
    expect(Number(factura.tipo_cambio_mxn)).toBe(1)
    expect(Number(factura.subtotal)).toBe(250)
    expect(Number(factura.impuestos)).toBe(40)
    expect(Number(factura.retenciones)).toBe(0)
    expect(Number(factura.total)).toBe(290)
    expect(factura.conceptos).toHaveLength(2)
    expect(factura.regimenFiscalEmisor?.codigo).toBe('612')
    expect(factura.regimenFiscalReceptor?.codigo).toBe('601')

    const lineas = [
      calcularLinea(
        { cantidad: 2, precio_unitario: 100 },
        { impuestosOC: [fixture.impuestoOrden] }
      ),
      calcularLinea({ cantidad: 1, precio_unitario: 50 }, { impuestosOC: [fixture.impuestoOrden2] })
    ]
    const totales = calcularTotales(lineas)
    expect(Number(factura.total)).toBe(totales.total)

    const persisted = await FacturaProveedor.findByPk(factura.id, {
      include: [{ model: ConceptoFactura, as: 'conceptos' }]
    })
    expect(persisted).not.toBeNull()
    expect(persisted.conceptos).toHaveLength(2)
    const impuestos = await ConceptoFacturaImpuesto.findAll({
      where: { concepto_factura_id: persisted.conceptos.map((c) => c.id) }
    })
    expect(impuestos).toHaveLength(2)
    expect(impuestos.every((imp) => imp.naturaleza === 'traslado')).toBe(true)
    expect(Number(impuestos[0].importe) + Number(impuestos[1].importe)).toBe(40)
  })

  it('lista, consulta detalle y opciones de ordenes abiertas', async () => {
    const headers = await login(fixture.usuarioAprobador)
    const list = await req('GET', `/api/facturas?search=F${fixture.suffix.slice(-6)}`, headers)
    expect(list.status).toBe(200)
    expect(list.body.data).toHaveLength(1)
    expect(list.body.total).toBe(1)

    const detail = await req('GET', `/api/facturas/${principalId}`, headers)
    expect(detail.status).toBe(200)
    expect(detail.body.data.conceptos).toHaveLength(2)
    expect(detail.body.data.conceptos[0].impuestosDetalle).toHaveLength(1)
    expect(
      Number(
        detail.body.data.conceptos.find((c) => c.concepto_orden_id === fixture.conceptoOrden.id)
          .cantidad_pendiente
      )
    ).toBe(10)
    const lineaDetalle = detail.body.data.conceptos.find(
      (c) => c.concepto_orden_id === fixture.conceptoOrden.id
    )
    expect(lineaDetalle.distribuciones).toHaveLength(1)
    expect(Number(lineaDetalle.distribuciones[0].porcentaje)).toBe(100)
    expect(Number(lineaDetalle.distribuciones[0].monto)).toBe(232)

    const options = await req('GET', '/api/facturas/opciones-ordenes', headers)
    expect(options.status).toBe(200)
    expect(options.body.data.some((orden) => orden.id === fixture.orden.id)).toBe(true)
    expect(options.body.data.some((orden) => orden.id === borradorFixture.orden.id)).toBe(false)
    const option = options.body.data.find((orden) => orden.id === fixture.orden.id)
    expect(option.moneda).toBe('MXN')
    // La opción trae el régimen del proveedor y de la empresa para auto-seleccionarlos en la factura
    const regimenFisica = await RegimenFiscal.findOne({
      where: { codigo: '612', tipo_persona: 'fisica' }
    })
    const regimenMoral = await RegimenFiscal.findOne({
      where: { codigo: '601', tipo_persona: 'moral' }
    })
    expect(Number(option.proveedor.regimen_fiscal_id)).toBe(regimenFisica.id)
    expect(option.proveedor.regimenFiscal?.codigo).toBe('612')
    expect(Number(option.solicitud.empresa.regimen_fiscal_id)).toBe(regimenMoral.id)
    expect(option.solicitud.empresa.regimenFiscal?.codigo).toBe('601')
    expect(option.conceptos).toHaveLength(2)
    expect(option.conceptos[0].impuestosDetalle).toHaveLength(1)
    expect(Number(option.conceptos[0].cantidad_pendiente)).toBe(10)
    expect(Number(option.conceptos[1].cantidad_pendiente)).toBe(2)
    const headersParcial = await login(parcialFixture.usuarioGestion)
    const optionsParcial = await req('GET', '/api/facturas/opciones-ordenes', headersParcial)
    const opcionParcial = optionsParcial.body.data.find(
      (orden) => orden.id === parcialFixture.orden.id
    )
    expect(
      Number(
        opcionParcial.conceptos.find((c) => c.id === parcialFixture.conceptoOrden.id)
          .cantidad_pendiente
      )
    ).toBe(5)
    expect(
      Number(
        opcionParcial.conceptos.find((c) => c.id === parcialFixture.conceptoOrden.id)
          .cantidad_recibida
      )
    ).toBe(5)

    await fixture.orden.update({ facturacion_cerrada_en: new Date() })
    const closedOptions = await req('GET', '/api/facturas/opciones-ordenes', headers)
    expect(closedOptions.status).toBe(200)
    expect(closedOptions.body.data.some((orden) => orden.id === fixture.orden.id)).toBe(false)
    await fixture.orden.update({ facturacion_cerrada_en: null })
  })

  it('rechaza folio duplicado y UUID CFDI duplicado con 409', async () => {
    const headers = await login(fixture.usuarioGestion)
    const folio = folioUnico()
    const uuid = randomUUID()
    expect((await crear(headers, folio, { uuid_cfdi: uuid })).status).toBe(201)
    expect((await crear(headers, folio, { uuid_cfdi: randomUUID() })).status).toBe(409)
    expect((await crear(headers, folioUnico(), { uuid_cfdi: uuid })).status).toBe(409)
  })

  it('rechaza conceptos de otra OC, empresa o proveedor que no coinciden (400)', async () => {
    const headers = await login(fixture.usuarioGestion)
    const conceptoAjeno = await crear(headers, folioUnico(), {
      conceptos: [
        {
          concepto_orden_id: otraFixture.conceptoOrden.id,
          cantidad: 1,
          precio_unitario: 100
        }
      ]
    })
    expect(conceptoAjeno.status).toBe(400)

    const empresaMala = await crear(headers, folioUnico(), {
      empresa_id: fixture.empresaB.id
    })
    expect(empresaMala.status).toBe(400)

    const proveedorMalo = await crear(headers, folioUnico(), {
      proveedor_id: fixture.proveedor.id + 999999
    })
    expect(proveedorMalo.status).toBe(400)
  })

  it('rechaza OC borrador o con facturacion cerrada (409) y cantidad > ordenada (400)', async () => {
    const headersBorrador = await login(borradorFixture.usuarioGestion)
    const borrador = await req('POST', '/api/facturas', headersBorrador, {
      empresa_id: borradorFixture.empresa.id,
      proveedor_id: borradorFixture.proveedor.id,
      orden_compra_id: borradorFixture.orden.id,
      serie: 'FAC',
      folio: folioUnico(),
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2026-12-20',
      conceptos: [
        {
          concepto_orden_id: borradorFixture.conceptoOrden.id,
          cantidad: 1,
          precio_unitario: 100
        }
      ]
    })
    expect(borrador.status).toBe(409)

    const headers = await login(fixture.usuarioGestion)
    await fixture.orden.update({ facturacion_cerrada_en: new Date() })
    const cerrada = await crear(headers, folioUnico())
    await fixture.orden.update({ facturacion_cerrada_en: null })
    expect(cerrada.status).toBe(409)

    const excede = await crear(headers, folioUnico(), {
      conceptos: [
        {
          concepto_orden_id: fixture.conceptoOrden.id,
          cantidad: 999,
          precio_unitario: 100
        }
      ]
    })
    expect(excede.status).toBe(400)
  })

  it('rechaza fechas invertidas y totales enviados por cliente (400)', async () => {
    const headers = await login(fixture.usuarioGestion)
    const fechas = await crear(headers, folioUnico(), { fecha_vencimiento: '2026-12-01' })
    expect(fechas.status).toBe(400)
    const total = await crear(headers, folioUnico(), { total: 1 })
    expect(total.status).toBe(400)
  })

  it('editar borrador reemplaza lineas y recalcula totales', async () => {
    const headers = await login(fixture.usuarioGestion)
    const created = await crear(headers)
    expect(created.status).toBe(201)
    const factura = created.body.data
    const oldConceptIds = factura.conceptos.map((c) => c.id)

    const updated = await req('PATCH', `/api/facturas/${factura.id}`, headers, {
      conceptos: [
        {
          concepto_orden_id: fixture.conceptoOrden.id,
          cantidad: 3,
          precio_unitario: 100
        }
      ]
    })
    expect(updated.status).toBe(200)
    expect(updated.body.data.conceptos).toHaveLength(1)
    expect(Number(updated.body.data.total)).toBe(348)
    expect(Number(updated.body.data.impuestos)).toBe(48)
    expect(await ConceptoFactura.count({ where: { id: oldConceptIds } })).toBe(0)
    expect(
      await ConceptoFacturaImpuesto.count({ where: { concepto_factura_id: oldConceptIds } })
    ).toBe(0)
  })

  it('editar rechazada regresa a borrador y limpia motivo/revision', async () => {
    const headers = await login(fixture.usuarioGestion)
    const created = await crear(headers)
    expect(created.status).toBe(201)
    const id = created.body.data.id
    await FacturaProveedor.update(
      {
        estado: 'rechazada',
        motivo_rechazo: 'motivo previo',
        revisado_por: fixture.usuarioAprobador.id,
        fecha_revision: new Date()
      },
      { where: { id } }
    )
    const newFolio = folioUnico()
    const updated = await req('PATCH', `/api/facturas/${id}`, headers, { folio: newFolio })
    expect(updated.status).toBe(200)
    expect(updated.body.data.estado).toBe('borrador')
    expect(updated.body.data.motivo_rechazo).toBeNull()
    expect(updated.body.data.revisado_por).toBeNull()
    expect(updated.body.data.fecha_revision).toBeNull()
    expect(updated.body.data.folio).toBe(newFolio)
  })

  it('enviar sin lineas o superando lo recibido devuelve 400', async () => {
    const headers = await login(fixture.usuarioGestion)
    const vacia = await crear(headers, folioUnico(), { conceptos: [] })
    expect(vacia.status).toBe(400)

    const headersParcial = await login(parcialFixture.usuarioGestion)
    const excedeRecibido = await req('POST', '/api/facturas', headersParcial, {
      empresa_id: parcialFixture.empresa.id,
      proveedor_id: parcialFixture.proveedor.id,
      orden_compra_id: parcialFixture.orden.id,
      serie: 'FAC',
      folio: folioUnico(),
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2026-12-20',
      conceptos: [
        {
          concepto_orden_id: parcialFixture.conceptoOrden.id,
          cantidad: 6,
          precio_unitario: 100
        }
      ]
    })
    expect(excedeRecibido.status).toBe(400)
  })

  it('enviar factura valida cambia a pendiente_revision y escribe historial UUID', async () => {
    const headers = await login(parcialFixture.usuarioGestion)
    const created = await req('POST', '/api/facturas', headers, {
      empresa_id: parcialFixture.empresa.id,
      proveedor_id: parcialFixture.proveedor.id,
      orden_compra_id: parcialFixture.orden.id,
      serie: 'FAC',
      folio: folioUnico(),
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2026-12-20',
      conceptos: [
        {
          concepto_orden_id: parcialFixture.conceptoOrden.id,
          cantidad: 2,
          precio_unitario: 100
        },
        {
          concepto_orden_id: parcialFixture.conceptoOrden2.id,
          cantidad: 1,
          precio_unitario: 50
        }
      ]
    })
    expect(created.status).toBe(201)
    const id = created.body.data.id
    const sent = await req('POST', `/api/facturas/${id}/enviar`, headers)
    expect(sent.status).toBe(200)
    expect(sent.body.data.estado).toBe('pendiente_revision')

    const historial = await HistorialEstado.findOne({
      where: { entidad: 'factura_proveedor', entidad_uuid: id, estado_nuevo: 'pendiente_revision' }
    })
    expect(historial).not.toBeNull()
    expect(historial.entidad_id).toBeNull()
  })

  it('rechaza sin login, sin permiso o de empresa ajena (403)', async () => {
    const anon = await req('GET', '/api/facturas', { 'Content-Type': 'application/json' })
    expect(anon.status).toBe(403)

    const sinPermiso = await login(fixture.usuarioSinPermiso)
    expect((await req('GET', '/api/facturas', sinPermiso)).status).toBe(403)
    expect((await crear(sinPermiso)).status).toBe(403)

    const ajeno = await login(fixture.usuarioAjeno)
    const detail = await req('GET', `/api/facturas/${principalId}`, ajeno)
    expect(detail.status).toBe(403)
  })

  const payloadDe = (fx, folio, conceptos, extra = {}) => ({
    empresa_id: fx.empresa.id,
    proveedor_id: fx.proveedor.id,
    orden_compra_id: fx.orden.id,
    serie: 'FAC',
    folio,
    fecha_emision: '2026-12-10',
    fecha_vencimiento: '2026-12-20',
    conceptos,
    ...extra
  })

  it('aprueba factura valida, aplica costo real y respeta RBAC de aprobar/enviar', async () => {
    const fx = await crearFixtureFacturas({ montoPresupuesto: 100000 })
    const gestion = await login(fx.usuarioGestion)
    const aprobador = await login(fx.usuarioAprobador)
    const folio = folioUnico()
    const created = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folio, [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 2, precio_unitario: 100 },
        { concepto_orden_id: fx.conceptoOrden2.id, cantidad: 1, precio_unitario: 50 }
      ])
    )
    expect(created.status).toBe(201)
    const id = created.body.data.id
    expect(Number(created.body.data.total)).toBe(290)
    expect((await req('POST', `/api/facturas/${id}/enviar`, gestion)).status).toBe(200)

    // Sin permiso de aprobación y sin ser el creador -> 403
    const sinPermiso = await login(fx.usuarioSinPermiso)
    expect((await req('POST', `/api/facturas/${id}/aprobar`, sinPermiso)).status).toBe(403)
    const approved = await req('POST', `/api/facturas/${id}/aprobar`, aprobador)
    expect(approved.status).toBe(200)
    expect(approved.body.data.estado).toBe('aprobada')
    expect(approved.body.data.revisado_por).toBe(fx.usuarioAprobador.id)
    expect(approved.body.data.fecha_revision).not.toBeNull()
    expect(Number(approved.body.data.costo_real)).toBe(290)
    // La pendiente de la propia factura aprobada no se resta a sí misma
    const lineaAprobada = approved.body.data.conceptos.find(
      (c) => c.concepto_orden_id === fx.conceptoOrden.id
    )
    expect(Number(lineaAprobada.cantidad_pendiente)).toBe(10)

    const historial = await HistorialEstado.findOne({
      where: { entidad: 'factura_proveedor', entidad_uuid: id, estado_nuevo: 'aprobada' }
    })
    expect(historial).not.toBeNull()
    expect(historial.entidad_id).toBeNull()

    const presupuesto = await PresupuestoCentroCosto.findByPk(fx.presupuesto.id)
    expect(Number(presupuesto.monto_comprometido)).toBe(986)
    expect(Number(presupuesto.monto_real)).toBe(290)
    const movimiento = await MovimientoPresupuesto.findOne({
      where: { orden_compra_id: fx.orden.id, tipo: 'comprometido_a_real' }
    })
    expect(movimiento).not.toBeNull()
    expect(Number(movimiento.monto)).toBe(290)
    expect(movimiento.entidad).toBe('orden')
    expect(movimiento.entidad_id).toBe(fx.orden.id)
    expect(movimiento.comentario).toBe(`Factura FAC-${folio} (${id})`)

    expect((await req('POST', `/api/facturas/${id}/aprobar`, aprobador)).status).toBe(409)
    expect(
      (
        await req(
          'POST',
          '/api/facturas',
          aprobador,
          payloadDe(fx, folioUnico(), [
            { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
          ])
        )
      ).status
    ).toBe(403)

    const draft = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ])
    )
    expect(draft.status).toBe(201)
    expect(
      (await req('POST', `/api/facturas/${draft.body.data.id}/enviar`, aprobador)).status
    ).toBe(403)
    const canceled = await req('POST', `/api/facturas/${draft.body.data.id}/cancelar`, gestion, {
      motivo: 'Borrador de prueba'
    })
    expect(canceled.status).toBe(200)
    expect(canceled.body.data.estado).toBe('cancelada')
  })

  it('aprueba factura parcial y revierte segunda factura que excede lo recibido', async () => {
    const fx = await crearFixtureFacturas({ montoPresupuesto: 100000 })
    const gestion = await login(fx.usuarioGestion)
    const aprobador = await login(fx.usuarioAprobador)

    const first = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 6, precio_unitario: 100 }
      ])
    )
    expect(first.status).toBe(201)
    await req('POST', `/api/facturas/${first.body.data.id}/enviar`, gestion)
    const firstApproved = await req(
      'POST',
      `/api/facturas/${first.body.data.id}/aprobar`,
      aprobador
    )
    expect(firstApproved.status).toBe(200)
    expect(Number(firstApproved.body.data.costo_real)).toBe(696)

    const second = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 5, precio_unitario: 100 }
      ])
    )
    // cap acumulativo al crear: aprobada6 + esta5 > pendiente4 ->400
    expect(second.status).toBe(400)
    expect(second.body.message).toContain('pendiente')
    const presupuesto = await presupuestoDe(fx)
    expect(Number(presupuesto.monto_comprometido)).toBe(580)
    expect(Number(presupuesto.monto_real)).toBe(696)
    expect(
      await MovimientoPresupuesto.count({
        where: { orden_compra_id: fx.orden.id, tipo: 'comprometido_a_real' }
      })
    ).toBe(1)
  })

  it('revierte aprobacion cuando el monto real excede compromiso y disponible', async () => {
    const fx = await crearFixtureFacturas({ montoPresupuesto: 1276 })
    const gestion = await login(fx.usuarioGestion)
    const aprobador = await login(fx.usuarioAprobador)
    const created = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 2000 }
      ])
    )
    expect(created.status).toBe(201)
    const id = created.body.data.id
    expect(Number(created.body.data.total)).toBe(2320)
    expect((await req('POST', `/api/facturas/${id}/enviar`, gestion)).status).toBe(200)
    expect((await req('POST', `/api/facturas/${id}/aprobar`, aprobador)).status).toBe(400)

    const factura = await FacturaProveedor.findByPk(id)
    expect(factura.estado).toBe('pendiente_revision')
    expect(factura.revisado_por).toBeNull()
    const presupuesto = await presupuestoDe(fx)
    expect(Number(presupuesto.monto_comprometido)).toBe(1276)
    expect(Number(presupuesto.monto_real)).toBe(0)
    expect(
      await MovimientoPresupuesto.count({
        where: { orden_compra_id: fx.orden.id, tipo: 'comprometido_a_real' }
      })
    ).toBe(0)
    expect(
      await HistorialEstado.count({ where: { entidad_uuid: id, estado_nuevo: 'aprobada' } })
    ).toBe(0)
  })

  it('rechaza con motivo, edita rechazada a borrador y reenvia', async () => {
    const fx = await crearFixtureFacturas()
    const gestion = await login(fx.usuarioGestion)
    const aprobador = await login(fx.usuarioAprobador)
    const created = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ])
    )
    expect(created.status).toBe(201)
    const id = created.body.data.id
    expect((await req('POST', `/api/facturas/${id}/enviar`, gestion)).status).toBe(200)

    expect((await req('POST', `/api/facturas/${id}/rechazar`, aprobador, {})).status).toBe(400)
    const rejected = await req('POST', `/api/facturas/${id}/rechazar`, aprobador, {
      motivo: 'Documento incorrecto'
    })
    expect(rejected.status).toBe(200)
    expect(rejected.body.data.estado).toBe('rechazada')
    expect(rejected.body.data.motivo_rechazo).toBe('Documento incorrecto')
    expect(rejected.body.data.revisado_por).toBe(fx.usuarioAprobador.id)
    expect(rejected.body.data.fecha_revision).not.toBeNull()
    expect(
      (await req('POST', `/api/facturas/${id}/rechazar`, aprobador, { motivo: 'Otra vez' })).status
    ).toBe(409)
    expect((await req('POST', `/api/facturas/${id}/enviar`, gestion)).status).toBe(409)

    const edited = await req('PATCH', `/api/facturas/${id}`, gestion, { folio: folioUnico() })
    expect(edited.status).toBe(200)
    expect(edited.body.data.estado).toBe('borrador')
    expect(edited.body.data.motivo_rechazo).toBeNull()
    expect(edited.body.data.revisado_por).toBeNull()
    expect(edited.body.data.fecha_revision).toBeNull()

    const resent = await req('POST', `/api/facturas/${id}/enviar`, gestion)
    expect(resent.status).toBe(200)
    expect(resent.body.data.estado).toBe('pendiente_revision')
  })

  it('update bloquea si la orden ya cerro facturacion', async () => {
    const fx = await crearFixtureFacturas()
    const gestion = await login(fx.usuarioGestion)
    const created = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ])
    )
    expect(created.status).toBe(201)
    const id = created.body.data.id

    await OrdenCompra.update({ facturacion_cerrada_en: new Date() }, { where: { id: fx.orden.id } })
    const patch = await req('PATCH', `/api/facturas/${id}`, gestion, { folio: folioUnico() })
    expect(patch.status).toBe(409)
    expect(patch.body.message).toContain('ya fue cerrada')
  })

  it('enviar bloquea cuando el acumulado supera lo recibido', async () => {
    const fx = await crearFixtureFacturas()
    const gestion = await login(fx.usuarioGestion)

    const crearYEnviar = async (cantidad) => {
      const created = await req(
        'POST',
        '/api/facturas',
        gestion,
        payloadDe(fx, folioUnico(), [
          { concepto_orden_id: fx.conceptoOrden.id, cantidad, precio_unitario: 100 }
        ])
      )
      expect(created.status).toBe(201)
      return req('POST', `/api/facturas/${created.body.data.id}/enviar`, gestion)
    }

    // recibido = 10 (fixture): 6 + 6 superaría el cap acumulado (al crear ya rechaza)
    expect((await crearYEnviar(6)).status).toBe(200)
    const segundaCrear = await req('POST', '/api/facturas', gestion, {
      empresa_id: fx.empresa.id,
      proveedor_id: fx.proveedor.id,
      orden_compra_id: fx.orden.id,
      serie: 'FAC',
      folio: folioUnico(),
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2026-12-20',
      conceptos: [{ concepto_orden_id: fx.conceptoOrden.id, cantidad: 6, precio_unitario: 100 }]
    })
    expect(segundaCrear.status).toBe(400)
    expect(segundaCrear.body.message).toContain('pendiente')
  })

  it('permite cancelar en borrador, pendiente y rechazada; bloquea aprobada y transiciones invalidas', async () => {
    const fx = await crearFixtureFacturas()
    const gestion = await login(fx.usuarioGestion)
    const aprobador = await login(fx.usuarioAprobador)
    const crearDraft = async () => {
      const res = await req(
        'POST',
        '/api/facturas',
        gestion,
        payloadDe(fx, folioUnico(), [
          { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
        ])
      )
      expect(res.status).toBe(201)
      return res.body.data.id
    }

    const draft1 = await crearDraft()
    expect((await req('POST', `/api/facturas/${draft1}/aprobar`, aprobador)).status).toBe(409)
    expect((await req('POST', `/api/facturas/${draft1}/cancelar`, gestion, {})).status).toBe(400)
    expect(
      (await req('POST', `/api/facturas/${draft1}/cancelar`, gestion, { motivo: 'ab' })).status
    ).toBe(400)
    const cancelDraft = await req('POST', `/api/facturas/${draft1}/cancelar`, gestion, {
      motivo: 'Duplicada'
    })
    expect(cancelDraft.status).toBe(200)
    expect(cancelDraft.body.data.estado).toBe('cancelada')
    expect(cancelDraft.body.data.motivo_cancelacion).toBe('Duplicada')
    const histCancel = cancelDraft.body.data.historial.find((h) => h.estado_nuevo === 'cancelada')
    expect(histCancel.estado_anterior).toBe('borrador')
    expect(
      (await req('POST', `/api/facturas/${draft1}/cancelar`, gestion, { motivo: 'Otra vez' }))
        .status
    ).toBe(409)
    expect((await req('POST', `/api/facturas/${draft1}/enviar`, gestion)).status).toBe(409)

    const draft2 = await crearDraft()
    await req('POST', `/api/facturas/${draft2}/enviar`, gestion)
    expect(
      (await req('POST', `/api/facturas/${draft2}/cancelar`, gestion, { motivo: 'Sin soporte' }))
        .status
    ).toBe(200)

    const draft3 = await crearDraft()
    await req('POST', `/api/facturas/${draft3}/enviar`, gestion)
    await req('POST', `/api/facturas/${draft3}/rechazar`, aprobador, { motivo: 'Incorrecta' })
    expect(
      (
        await req('POST', `/api/facturas/${draft3}/cancelar`, gestion, {
          motivo: 'Cancelada tras rechazo'
        })
      ).status
    ).toBe(200)

    const draft4 = await crearDraft()
    await req('POST', `/api/facturas/${draft4}/enviar`, gestion)
    expect((await req('POST', `/api/facturas/${draft4}/aprobar`, aprobador)).status).toBe(200)
    expect(
      (await req('POST', `/api/facturas/${draft4}/cancelar`, gestion, { motivo: 'Tarde' })).status
    ).toBe(409)
    expect((await req('POST', `/api/facturas/${draft4}/enviar`, gestion)).status).toBe(409)
    expect(
      (await req('PATCH', `/api/facturas/${draft4}`, gestion, { folio: folioUnico() })).status
    ).toBe(409)
  })

  it('cierra facturacion de OC completada, libera residual exacto y bloquea cierres invalidos', async () => {
    const fx = await crearFixtureFacturas({ montoPresupuesto: 100000 })
    const gestion = await login(fx.usuarioGestion)
    const aprobador = await login(fx.usuarioAprobador)
    const cerrarPath = `/api/facturas/ordenes/${fx.orden.id}/cerrar-facturacion`

    const draft = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ])
    )
    expect(draft.status).toBe(201)
    expect((await req('POST', cerrarPath, gestion)).status).toBe(409)
    expect(
      (
        await req('POST', `/api/facturas/${draft.body.data.id}/cancelar`, gestion, {
          motivo: 'Pendiente de refacturar'
        })
      ).status
    ).toBe(200)

    const invoice = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 2, precio_unitario: 100 }
      ])
    )
    expect(invoice.status).toBe(201)
    await req('POST', `/api/facturas/${invoice.body.data.id}/enviar`, gestion)
    const approved = await req('POST', `/api/facturas/${invoice.body.data.id}/aprobar`, aprobador)
    expect(approved.status).toBe(200)
    expect(Number(approved.body.data.costo_real)).toBe(232)

    expect((await req('POST', cerrarPath, aprobador)).status).toBe(403)
    const closed = await req('POST', cerrarPath, gestion)
    expect(closed.status).toBe(200)
    expect(closed.body.data.facturacion_cerrada_en).not.toBeNull()
    expect(closed.body.data.facturacion_cerrada_por).toBe(fx.usuarioGestion.id)

    const orden = await OrdenCompra.findByPk(fx.orden.id)
    expect(orden.facturacion_cerrada_en).not.toBeNull()
    expect(orden.facturacion_cerrada_por).toBe(fx.usuarioGestion.id)

    const presupuesto = await presupuestoDe(fx)
    expect(Number(presupuesto.monto_comprometido)).toBe(0)
    expect(Number(presupuesto.monto_real)).toBe(232)
    const liberacion = await MovimientoPresupuesto.findOne({
      where: { orden_compra_id: fx.orden.id, tipo: 'liberacion_compromiso' }
    })
    expect(liberacion).not.toBeNull()
    expect(Number(liberacion.monto)).toBe(1044)
    expect(liberacion.presupuesto_id).toBe(fx.presupuesto.id)
    expect(liberacion.entidad).toBe('orden')
    expect(liberacion.entidad_id).toBe(fx.orden.id)
    expect(liberacion.comentario).toBe(`Cierre facturacion OC ${fx.orden.folio}`)

    expect((await req('POST', cerrarPath, gestion)).status).toBe(409)
    const afterClose = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ])
    )
    expect(afterClose.status).toBe(409)

    const borradorHeaders = await login(borradorFixture.usuarioGestion)
    expect(
      (
        await req(
          'POST',
          `/api/facturas/ordenes/${borradorFixture.orden.id}/cerrar-facturacion`,
          borradorHeaders
        )
      ).status
    ).toBe(409)
  })

  it('debe devolver los movimientos de un presupuesto existente', async () => {
    const adminHeaders = await login(fixture.usuarioAdmin)
    const res = await req(
      'GET',
      `/api/presupuestos/${fixture.presupuesto.id}/movimientos`,
      adminHeaders
    )
    expect(res.status).toBe(200)
    const movimientos = res.body.data
    expect(Array.isArray(movimientos)).toBe(true)
    if (movimientos.length > 0) {
      expect(movimientos[0]).toHaveProperty('id')
      expect(movimientos[0]).toHaveProperty('tipo')
      expect(movimientos[0]).toHaveProperty('monto')
    }
  })

  it('crea factura ignorando impuestosDetalle del payload y tomando los de la orden', async () => {
    const headers = await login(fixture.usuarioGestion)
    const res = await crear(headers, folioUnico(), {
      conceptos: [
        {
          concepto_orden_id: fixture.conceptoOrden.id,
          cantidad: 2,
          precio_unitario: 100,
          impuestosDetalle: [
            { tipo_impuesto: 'IVA', naturaleza: 'traslado', tasa_o_cuota: 8, exento: false }
          ]
        },
        {
          concepto_orden_id: fixture.conceptoOrden2.id,
          cantidad: 1,
          precio_unitario: 50,
          impuestosDetalle: [
            { tipo_impuesto: 'IVA', naturaleza: 'traslado', tasa_o_cuota: 8, exento: false }
          ]
        }
      ]
    })
    expect(res.status).toBe(201)
    expect(Number(res.body.data.subtotal)).toBe(250)
    // El payload trae tasa 8%, pero manda el impuesto de la orden (IVA 16%)
    expect(Number(res.body.data.impuestos)).toBe(40)
    expect(Number(res.body.data.total)).toBe(290)
  })

  it('el creador puede aprobar su propia factura sin permiso de aprobación', async () => {
    const fx = await crearFixtureFacturas({ montoPresupuesto: 100000 })
    const gestion = await login(fx.usuarioGestion)
    const created = await req(
      'POST',
      '/api/facturas',
      gestion,
      payloadDe(fx, folioUnico(), [
        { concepto_orden_id: fx.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ])
    )
    expect(created.status).toBe(201)
    expect(Number(created.body.data.created_by)).toBe(fx.usuarioGestion.id)
    const id = created.body.data.id
    expect((await req('POST', `/api/facturas/${id}/enviar`, gestion)).status).toBe(200)
    const approved = await req('POST', `/api/facturas/${id}/aprobar`, gestion)
    expect(approved.status).toBe(200)
    expect(approved.body.data.estado).toBe('aprobada')
    expect(approved.body.data.revisado_por).toBe(fx.usuarioGestion.id)
  })

  it('usa el régimen elegido en el payload sobre el configurado del proveedor', async () => {
    const regimenMoral = await RegimenFiscal.findOne({
      where: { codigo: '601', tipo_persona: 'moral' }
    })
    const headers = await login(fixture.usuarioGestion)
    const res = await crear(headers, folioUnico(), {
      regimen_fiscal_emisor_id: regimenMoral.id
    })
    expect(res.status).toBe(201)
    expect(res.body.data.regimenFiscalEmisor?.codigo).toBe('601')
  })

  it('actualizar factura borrador con proveedor distinto a la orden lo alinea y no falla', async () => {
    const headers = await login(fixture.usuarioGestion)
    const creada = await crear(headers)
    expect(creada.status).toBe(201)
    const facturaId = creada.body.data.id
    const proveedorAjeno = await Proveedor.create({
      razon_social: `Prov Ajeno ${fixture.suffix}`
    })
    await FacturaProveedor.update({ proveedor_id: proveedorAjeno.id }, { where: { id: facturaId } })
    const patch = await req('PATCH', `/api/facturas/${facturaId}`, headers, { serie: 'FAC' })
    expect(patch.status).toBe(200)
    const alineada = await FacturaProveedor.findByPk(facturaId)
    expect(alineada.proveedor_id).toBe(fixture.proveedor.id)
  })

  it('permite facturar orden generada aun no completada', async () => {
    await borradorFixture.orden.update({ estado: 'generada' })
    const headers = await login(borradorFixture.usuarioGestion)
    const options = await req('GET', '/api/facturas/opciones-ordenes', headers)
    expect(options.body.data.some((orden) => orden.id === borradorFixture.orden.id)).toBe(true)
    const creada = await req('POST', '/api/facturas', headers, {
      empresa_id: borradorFixture.empresa.id,
      proveedor_id: borradorFixture.proveedor.id,
      orden_compra_id: borradorFixture.orden.id,
      serie: 'FAC',
      folio: folioUnico(),
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2026-12-20',
      conceptos: [
        { concepto_orden_id: borradorFixture.conceptoOrden.id, cantidad: 1, precio_unitario: 100 }
      ]
    })
    expect(creada.status).toBe(201)
    await borradorFixture.orden.update({ estado: 'borrador' })
  })

  it('debe retornar 403 si la empresa no pertenece al usuario', async () => {
    const adminHeaders = await login(otraFixture.usuarioAdmin)
    const res = await req(
      'GET',
      `/api/presupuestos/${fixture.presupuesto.id}/movimientos`,
      adminHeaders
    )
    expect(res.status).toBe(403)
  })

  it('debe retornar 404 si el presupuesto no existe', async () => {
    const adminHeaders = await login(fixture.usuarioAdmin)
    const res = await req('GET', '/api/presupuestos/999999/movimientos', adminHeaders)
    expect(res.status).toBe(404)
  })
})

const presupuestoDe = async (fx) => PresupuestoCentroCosto.findByPk(fx.presupuesto.id)
