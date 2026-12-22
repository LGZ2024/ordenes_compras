import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { OrdenAprobacion } from '../../../models/orden_aprobaciones.js'
import { ConceptoOrdenCompra } from '../../../models/conceptos_orden_compra.js'
import { ConceptoOrdenImpuesto } from '../../../models/conceptos_orden_impuestos.js'
import { OrdenDocumento } from '../../../models/orden_documentos.js'
import { Cotizacion } from '../../../models/cotizaciones.js'
import { ConceptoCotizacion } from '../../../models/conceptos_cotizacion.js'
import { ConceptoCotizacionImpuesto } from '../../../models/conceptos_cotizacion_impuestos.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { ConceptoSolicitud } from '../../../models/conceptos_solicituds.js'
import { ConceptoSolicitudImpuesto } from '../../../models/conceptos_solicitud_impuestos.js'
import { Temporada } from '../../../models/temporadas.js'
import { DistribucionCentroCosto } from '../../../models/distribuciones_centro_costo.js'
import { CentroCosto } from '../../../models/centros_costos.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Empresa } from '../../../models/empresas.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { Usuario } from '../../../models/usuarios.js'
import { registrarMovimiento, registrarMovimientoPool } from './presupuestos.service.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import {
  ConflictError,
  ForbiddenError,
  InternalServerError,
  NotFoundError,
  ValidationError
} from '../../../shared/utils/CustomError.js'
import { assertCantidadPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { assertMetodoPagoActivo } from '../../catalogs/services/metodosPago.service.js'
import logger from '../../../shared/utils/logger.js'
import { enviarCorreo } from '../../../emails/index.js'
import { generarOrdenPdf } from '../../../emails/ordenCompraPdf.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { asegurarPrecioReferenciaProveedor } from '../../catalogs/services/proveedores.service.js'
import { resolverMonedaYTipoCambio } from '../../catalogs/services/monedas.service.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { FacturaProveedor } from '../../../models/facturas_proveedor.js'

const round4 = (value) => Number(value.toFixed(4))

const ordenInclude = [
  {
    model: SolicitudCompra,
    as: 'solicitud',
    attributes: [
      'id',
      'folio',
      'estado',
      'empresa_id',
      'fecha_requerida',
      'fecha_solicitud',
      'temporada_id',
      'metodo_pago_id',
      'condicion_pago_id',
      'requiere_cotizacion'
    ],
    include: [
      { model: Temporada, as: 'temporada', attributes: ['id', 'temporada'] },
      { model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre'] },
      { model: MetodoPago, as: 'metodoPago', attributes: ['id', 'nombre'] }
    ]
  },
  {
    model: Proveedor,
    as: 'proveedor',
    attributes: [
      'id',
      'razon_social',
      'nombre_comercial',
      'rfc',
      'regimen_fiscal_id',
      'contacto',
      'telefono',
      'correo',
      'direccion',
      'ciudad',
      'estado'
    ],
    include: [{ model: RegimenFiscal, as: 'regimenFiscal', attributes: ['id', 'codigo', 'nombre'] }]
  },
  {
    model: Cotizacion,
    as: 'cotizacion',
    attributes: ['id', 'numero_cotizacion', 'moneda', 'tipo_cambio_mxn', 'fecha_vigencia'],
    include: [{ model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre'] }]
  },
  {
    model: CondicionPago,
    as: 'condicionPago',
    attributes: ['id', 'nombre']
  },
  {
    model: MetodoPago,
    as: 'metodoPago',
    attributes: ['id', 'nombre']
  },
  {
    model: ConceptoOrdenCompra,
    as: 'conceptos',
    include: [
      { model: ConceptoOrdenImpuesto, as: 'impuestosDetalle' },
      {
        model: UnidadMedida,
        as: 'unidadMedida',
        attributes: ['id', 'codigo', 'nombre', 'permite_decimales']
      }
    ]
  },
  {
    model: OrdenAprobacion,
    as: 'aprobaciones',
    attributes: ['id', 'nivel', 'aprobador_id', 'estado', 'fecha_decision', 'comentario'],
    include: [{ model: Usuario, as: 'aprobador', attributes: ['id', 'nombre_completo'] }]
  }
]

const estatusFacturaDeOrden = (facturas) => {
  if (!facturas?.length) return 'pendiente'
  const hayAprobada = facturas.some((f) => f.estado === 'aprobada')
  const hayPendiente = facturas.some((f) => ['pendiente_revision', 'borrador'].includes(f.estado))
  if (hayAprobada && hayPendiente) return 'mixta'
  if (hayAprobada) return 'facturada'
  if (facturas.some((f) => f.estado === 'pendiente_revision')) return 'en_revision'
  if (facturas.some((f) => ['borrador', 'rechazada'].includes(f.estado))) return 'registrada'
  return 'pendiente'
}

const adjuntarEstatusFactura = async (ordenesJson) => {
  const ids = (ordenesJson || []).map((o) => o.id)
  if (!ids.length) return ordenesJson
  const facturas = await FacturaProveedor.findAll({
    where: { orden_compra_id: { [Op.in]: ids } },
    attributes: ['orden_compra_id', 'estado']
  })
  const porOrden = new Map()
  for (const f of facturas) {
    porOrden.set(f.orden_compra_id, [...(porOrden.get(f.orden_compra_id) || []), f])
  }
  return ordenesJson.map((o) => ({
    ...o,
    factura_estatus: estatusFacturaDeOrden(porOrden.get(o.id))
  }))
}

const nextFolioOrden = async (transaction) => {
  const year = new Date().getFullYear()
  // SQL crudo a propósito: incluye filas soft-deleted para no reusar folios
  const [rows] = await sequelize.query('SELECT folio FROM ordenes_compra WHERE folio LIKE :pat', {
    replacements: { pat: `OC-${year}-%` },
    transaction
  })
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2])
    return Number.isInteger(n) && n > acc ? n : acc
  }, 0)
  return `OC-${year}-${String(max + 1).padStart(4, '0')}`
}

const documentosIncludeOrden = [
  {
    model: OrdenDocumento,
    as: 'documentos',
    attributes: [
      'id',
      'tipo',
      'nombre_original',
      'mime',
      'tamano_bytes',
      'created_at',
      'created_by'
    ],
    include: [{ model: Usuario, as: 'creadoPor', attributes: ['id', 'usuario', 'nombre_completo'] }]
  }
]

export async function getOrden(id, userId, transaction) {
  const orden = await OrdenCompra.findByPk(id, {
    include: [...ordenInclude, ...documentosIncludeOrden],
    transaction
  })
  if (!orden) throw new NotFoundError('Orden no encontrada', { id })
  await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
  // Historial de la orden + de sus decisiones de aprobación (spec: detalle con historial)
  const aprobIds = (orden.aprobaciones || []).map((a) => a.id)
  const whereHistorial = aprobIds.length
    ? {
        [Op.or]: [
          { entidad: 'orden_compra', entidad_id: id },
          { entidad: 'orden_aprobacion', entidad_id: aprobIds }
        ]
      }
    : { entidad: 'orden_compra', entidad_id: id }
  const historial = await HistorialEstado.findAll({
    where: whereHistorial,
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })
  const [conEstatus] = await adjuntarEstatusFactura([orden.toJSON()])
  // Reparto por centro de costo (vía concepto de cotización → concepto de solicitud)
  const ccIds = [
    ...new Set((conEstatus.conceptos || []).map((c) => c.concepto_cotizacion_id).filter(Boolean))
  ]
  if (ccIds.length) {
    const ccs = await ConceptoCotizacion.findAll({
      where: { id: ccIds },
      attributes: ['id', 'concepto_solicitud_id'],
      transaction
    })
    const solPorCc = new Map(ccs.map((cc) => [cc.id, cc.concepto_solicitud_id]))
    const solIds = [...new Set(ccs.map((cc) => cc.concepto_solicitud_id).filter(Boolean))]
    const dists = solIds.length
      ? await DistribucionCentroCosto.findAll({
          where: { concepto_solicitud_id: solIds },
          include: [
            { model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] }
          ],
          transaction
        })
      : []
    const distPorSol = new Map()
    for (const d of dists) {
      const lista = distPorSol.get(d.concepto_solicitud_id) || []
      lista.push(d.toJSON())
      distPorSol.set(d.concepto_solicitud_id, lista)
    }
    conEstatus.conceptos = (conEstatus.conceptos || []).map((c) => ({
      ...c,
      distribuciones: distPorSol.get(solPorCc.get(c.concepto_cotizacion_id)) || []
    }))
  }
  return { ...conEstatus, historial }
}

// Copia una linea de cotizacion a orden: catalogo/precio inmutables del servidor,
// cantidades editables <= cotizada, impuestos prorrateados (paridad trg_concepto_orden_catalogo)
const buildConceptosOrden = async (
  items,
  cotizacion,
  ordenId,
  transaction,
  monedaReferencia = cotizacion.moneda
) => {
  let subtotal = 0
  let impuestosTotal = 0
  let retencionesTotal = 0

  for (const item of items) {
    const cc = await ConceptoCotizacion.findOne({
      where: { id: item.concepto_cotizacion_id, cotizacion_id: cotizacion.id },
      transaction
    })
    if (!cc) {
      throw new ValidationError('El renglon no pertenece a la cotizacion seleccionada')
    }
    if (!(Number(item.cantidad) > 0 && Number(item.cantidad) <= Number(cc.cantidad))) {
      throw new ValidationError('La cantidad no puede exceder la cantidad cotizada')
    }
    const unidadItem = cc.unidad_medida_id
      ? await UnidadMedida.findByPk(cc.unidad_medida_id, { transaction })
      : null
    assertCantidadPorUnidad({ nombre: cc.descripcion, unidadMedida: unidadItem }, item.cantidad)

    // Redondeo half-up a4 dec exacto (paridad ROUND de MySQL): el producto se
    // computa en enteros (cant2dec × precio4dec = unidades de1e-6) y se redondea
    // con +50/100 → enteros de1e-4. Evita el caso half-case0.25×1.0002=0.25005
    // donde ROUND(MySQL)=0.2501 pero toFixed(JS)=0.2500 → CHECK violation →500.
    const cantInt = BigInt(Math.round(Number(item.cantidad) * 100))
    const precioInt = BigInt(Math.round(Number(cc.precio_unitario) * 10000))
    const base4 = (cantInt * precioInt + 50n) / 100n
    const base = Number(base4) / 10000
    const ratio = Number(item.cantidad) / Number(cc.cantidad)
    // Impuestos capturados en la orden (payload) tienen prioridad; sin payload se
    // prorratean los de la cotización (legacy).
    const payloadImpuestos = Array.isArray(item.impuestos) ? item.impuestos : null
    const ccImpuestos = payloadImpuestos
      ? payloadImpuestos.map((imp) => ({ ...imp, id: null }))
      : await ConceptoCotizacionImpuesto.findAll({
          where: { concepto_cotizacion_id: cc.id },
          transaction
        })

    let impuestosSum = 0
    let retencionesSum = 0
    const detalle = []
    for (const imp of ccImpuestos) {
      const baseCalculada = payloadImpuestos ? base : round4(Number(imp.base) * ratio)
      let importe = 0
      if (imp.tipo_factor === 'tasa') {
        importe = round4((baseCalculada * Number(imp.tasa_cuota)) / 100)
      } else if (imp.tipo_factor === 'cuota') {
        importe = round4(Number(item.cantidad) * Number(imp.tasa_cuota))
      }
      if (imp.tipo_impuesto === 'retencion') {
        retencionesSum += importe
      } else {
        impuestosSum += importe
      }
      detalle.push({
        concepto_cotizacion_impuesto_id: imp.id ?? null,
        codigo_impuesto: imp.codigo_impuesto,
        tipo_impuesto: imp.tipo_impuesto,
        tipo_factor: imp.tipo_factor,
        tasa_cuota: imp.tasa_cuota ?? null,
        base: baseCalculada,
        importe
      })
    }
    impuestosSum = round4(impuestosSum)
    retencionesSum = round4(retencionesSum)
    const total4 =
      base4 + BigInt(Math.round(impuestosSum * 10000)) - BigInt(Math.round(retencionesSum * 10000))
    const total = Number(total4) / 10000

    const conceptoOrden = await ConceptoOrdenCompra.create(
      {
        orden_compra_id: ordenId,
        cotizacion_id: cotizacion.id,
        concepto_cotizacion_id: cc.id,
        descripcion: cc.descripcion,
        tipo_concepto: cc.tipo_concepto,
        producto_id: cc.producto_id,
        servicio_id: cc.servicio_id,
        cantidad: item.cantidad,
        unidad_medida_id: cc.unidad_medida_id,
        precio_unitario: cc.precio_unitario,
        impuestos: impuestosSum,
        retenciones: retencionesSum,
        total
      },
      { transaction }
    )
    for (const fila of detalle) {
      await ConceptoOrdenImpuesto.create(
        { ...fila, concepto_orden_id: conceptoOrden.id },
        { transaction }
      )
    }
    // La moneda se captura en la orden: el precio de referencia se sella con ella
    await asegurarPrecioReferenciaProveedor(
      {
        proveedorId: cotizacion.proveedor_id,
        tipoConcepto: cc.tipo_concepto,
        referenciaId: cc.producto_id || cc.servicio_id,
        precioUnitario: cc.precio_unitario,
        moneda: monedaReferencia,
        diasEntrega: cotizacion.dias_entrega ?? null
      },
      transaction
    )

    subtotal += base
    impuestosTotal += impuestosSum
    retencionesTotal += retencionesSum
  }

  return {
    subtotal: round4(subtotal),
    impuestos: round4(impuestosTotal),
    retenciones: round4(retencionesTotal),
    total: round4(round4(subtotal) + round4(impuestosTotal) - round4(retencionesTotal))
  }
}

export async function createOrden(data, userId) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await sequelize.transaction(async (transaction) => {
        // Orden de locks global solicitud→quote→(lecturas): evita deadlock con
        // decidirAprobacion/seleccionar (review: lock-order inversion →1213 →500)
        const quoteInicial = await Cotizacion.findByPk(data.cotizacion_id, {
          attributes: ['id', 'solicitud_id'],
          transaction
        })
        if (!quoteInicial) {
          throw new NotFoundError('Cotización no encontrada', { id: data.cotizacion_id })
        }
        const solicitud = await SolicitudCompra.findByPk(quoteInicial.solicitud_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        })
        if (!solicitud) {
          throw new NotFoundError('Solicitud no encontrada', { id: quoteInicial.solicitud_id })
        }
        const cotizacion = await Cotizacion.findByPk(data.cotizacion_id, {
          include: [{ model: SolicitudCompra, as: 'solicitud' }],
          transaction,
          lock: transaction.LOCK.UPDATE
        })
        if (!cotizacion || cotizacion.solicitud_id !== solicitud.id) {
          throw new NotFoundError('Cotización no encontrada', { id: data.cotizacion_id })
        }
        await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)

        if (cotizacion.estado !== 'seleccionada') {
          throw new ValidationError(
            'La orden debe usar la cotizacion seleccionada de una solicitud validada'
          )
        }
        if (cotizacion.solicitud.estado !== 'proveedor_seleccionado') {
          throw new ConflictError('La solicitud ya no esta disponible para generar una orden')
        }
        if (cotizacion.fecha_vigencia && cotizacion.fecha_vigencia < data.fecha_orden) {
          throw new ValidationError('La cotizacion esta vencida para la fecha de la orden')
        }

        // Sin FOR UPDATE: el lock de solicitud serializa creates concurrentes;
        // uq_orden_cotizacion_activa es el backstop
        const ordenActiva = await OrdenCompra.findOne({
          where: {
            solicitud_id: cotizacion.solicitud_id,
            estado: { [Op.notIn]: ['cancelada', 'rechazada'] }
          },
          transaction
        })
        if (ordenActiva) {
          throw new ConflictError('La solicitud ya tiene una orden de compra activa')
        }

        // Método/condición/moneda se capturan en la orden; fallback a la cotización (legacy)
        const condicionFinalId = data.condicion_pago_id ?? cotizacion.condicion_pago_id ?? null
        if (condicionFinalId == null) {
          throw new ValidationError('condicion_pago_id es requerido para generar la orden')
        }
        if (data.condicion_pago_id != null) {
          const condicionPago = await CondicionPago.findByPk(data.condicion_pago_id, {
            transaction
          })
          if (!condicionPago?.activo) {
            throw new ValidationError('La condición de pago no existe o está inactiva')
          }
        }
        let monedaFinal = cotizacion.moneda
        let decimalesFinal = cotizacion.decimales_moneda ?? null
        let tipoCambioFinal = cotizacion.tipo_cambio_mxn
        if (data.moneda) {
          const resuelta = await resolverMonedaYTipoCambio(data.moneda)
          monedaFinal = resuelta.moneda.codigo
          decimalesFinal = resuelta.decimales
          tipoCambioFinal = resuelta.tipo_cambio_mxn
        }
        const metodoFinal = data.metodo_pago_id ?? solicitud.metodo_pago_id ?? null
        await assertMetodoPagoActivo(metodoFinal, transaction)

        const folio = await nextFolioOrden(transaction)
        const orden = await OrdenCompra.create(
          {
            folio,
            solicitud_id: cotizacion.solicitud_id,
            proveedor_id: cotizacion.proveedor_id,
            cotizacion_id: cotizacion.id,
            fecha_orden: data.fecha_orden,
            subtotal: 0,
            impuestos: 0,
            retenciones: 0,
            total: 0,
            moneda: monedaFinal,
            decimales_moneda: decimalesFinal,
            tipo_cambio_mxn: tipoCambioFinal,
            condicion_pago_id: condicionFinalId,
            metodo_pago_id: metodoFinal,
            fecha_entrega: data.fecha_entrega ?? null,
            estado: 'borrador',
            elaborado_por: userId
          },
          { transaction }
        )

        const totales = await buildConceptosOrden(
          data.conceptos,
          cotizacion,
          orden.id,
          transaction,
          monedaFinal
        )
        Object.assign(orden, totales)
        orden.updated_at = new Date()
        await orden.save({ transaction })
        await writeHistorialOrden(
          'orden_compra',
          orden.id,
          null,
          'borrador',
          userId,
          'Orden creada',
          transaction
        )
        // Sin asignación manual: quien crea la orden es su aprobador (nivel 1)
        await OrdenAprobacion.create(
          { orden_compra_id: orden.id, aprobador_id: userId, nivel: 1, estado: 'pendiente' },
          { transaction }
        )

        return getOrden(orden.id, userId, transaction)
      })
    } catch (error) {
      // Reintentar en transacción nueva: con REPEATABLE-READ la consulta MAX+1
      // conserva snapshot viejo; repetir dentro de la misma tx reutiliza el folio.
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt === 0) continue
      throw toConflict(error, 'No se pudo generar el folio, intente de nuevo')
    }
  }
  throw new ConflictError('No se pudo generar el folio, intente de nuevo')
}

export async function createOrdenDesdeSolicitudDirecta(data, userId) {
  const cotizacionInterna = await sequelize.transaction(async (transaction) => {
    const solicitud = await SolicitudCompra.findByPk(data.solicitud_id, {
      include: [{ model: ConceptoSolicitud, as: 'conceptos' }],
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id: data.solicitud_id })
    await assertEmpresaAsignada(solicitud.empresa_id, userId)
    if (solicitud.requiere_cotizacion) {
      throw new ValidationError('La solicitud requiere cotización; no aplica orden directa')
    }
    if (!['aprobada', 'proveedor_seleccionado'].includes(solicitud.estado)) {
      throw new ConflictError('La solicitud debe estar aprobada para generar orden directa')
    }
    if (solicitud.proveedor_id == null) {
      throw new ValidationError('proveedor_id es requerido en solicitud directa')
    }
    const ordenActiva = await OrdenCompra.findOne({
      where: {
        solicitud_id: solicitud.id,
        estado: { [Op.notIn]: ['cancelada', 'rechazada'] }
      },
      transaction
    })
    if (ordenActiva) {
      throw new ConflictError('La solicitud ya tiene una orden de compra activa')
    }
    const conceptos = solicitud.conceptos || []
    if (!conceptos.length) {
      throw new ValidationError('La solicitud debe contener al menos un concepto')
    }
    if (conceptos.some((c) => c.precio_estimado == null || Number(c.precio_estimado) <= 0)) {
      throw new ValidationError('Todos los conceptos directos requieren precio mayor a 0')
    }
    // Método/condición/moneda se capturan en la orden (no en la solicitud) y deben ser válidos
    const condicionDirecta = await CondicionPago.findByPk(data.condicion_pago_id, { transaction })
    if (!condicionDirecta?.activo) {
      throw new ValidationError('La condición de pago no existe o está inactiva')
    }
    const resueltaMoneda = await resolverMonedaYTipoCambio(data.moneda)
    const numeroCotizacion = `DIRECTA-${solicitud.folio}`
    let cotizacion = await Cotizacion.findOne({
      where: { solicitud_id: solicitud.id, numero_cotizacion: numeroCotizacion },
      transaction
    })
    if (!cotizacion) {
      const subtotal = round4(
        conceptos.reduce((acc, c) => acc + Number(c.cantidad) * Number(c.precio_estimado), 0)
      )
      cotizacion = await Cotizacion.create(
        {
          solicitud_id: solicitud.id,
          proveedor_id: solicitud.proveedor_id,
          numero_cotizacion: numeroCotizacion,
          fecha_cotizacion: data.fecha_orden,
          fecha_vigencia: null,
          dias_entrega: null,
          condicion_pago_id: data.condicion_pago_id,
          moneda: resueltaMoneda.moneda.codigo,
          decimales_moneda: resueltaMoneda.decimales,
          tipo_cambio_mxn: resueltaMoneda.tipo_cambio_mxn,
          subtotal,
          impuestos: 0,
          retenciones: 0,
          total: subtotal,
          estado: 'seleccionada'
        },
        { transaction }
      )
      const conceptosCotizacionCreados = await ConceptoCotizacion.bulkCreate(
        conceptos.map((c) => ({
          cotizacion_id: cotizacion.id,
          concepto_solicitud_id: c.id,
          tipo_concepto: c.tipo_concepto,
          producto_id: c.producto_id ?? null,
          servicio_id: c.servicio_id ?? null,
          unidad_medida_id: c.unidad_medida_id ?? null,
          descripcion: c.descripcion,
          cantidad: c.cantidad,
          precio_unitario: c.precio_estimado,
          impuestos: 0,
          retenciones: 0,
          total: round4(Number(c.cantidad) * Number(c.precio_estimado))
        })),
        { transaction }
      )
      for (const c of conceptos) {
        await asegurarPrecioReferenciaProveedor(
          {
            proveedorId: solicitud.proveedor_id,
            tipoConcepto: c.tipo_concepto,
            referenciaId: c.producto_id || c.servicio_id,
            precioUnitario: c.precio_estimado,
            moneda: resueltaMoneda.moneda.codigo
          },
          transaction
        )
      }
      // Impuestos: primero el payload de la orden; si no viene ninguno, los capturados en la solicitud (legacy)
      const payloadPorConcepto = new Map(
        (data.conceptos || [])
          .filter((c) => c.impuestos !== undefined)
          .map((c) => [Number(c.concepto_solicitud_id), c.impuestos || []])
      )
      let impuestosFuente = []
      if (payloadPorConcepto.size) {
        impuestosFuente = [...payloadPorConcepto.entries()].flatMap(([sid, imps]) =>
          imps.map((imp) => ({ ...imp, concepto_solicitud_id: sid }))
        )
      } else {
        const dbImps = await ConceptoSolicitudImpuesto.findAll({
          where: { concepto_solicitud_id: conceptos.map((c) => c.id) },
          transaction
        })
        impuestosFuente = dbImps.map((imp) => ({
          concepto_solicitud_id: imp.concepto_solicitud_id,
          codigo_impuesto: imp.codigo_impuesto,
          tipo_impuesto: imp.tipo_impuesto,
          tipo_factor: imp.tipo_factor,
          tasa_cuota: imp.tasa_cuota
        }))
      }
      if (impuestosFuente.length) {
        const cotPorSolicitud = new Map(
          conceptosCotizacionCreados.map((cc) => [cc.concepto_solicitud_id, cc])
        )
        const creadosImp = await ConceptoCotizacionImpuesto.bulkCreate(
          impuestosFuente.map((imp) => {
            const cc = cotPorSolicitud.get(imp.concepto_solicitud_id)
            const base = round4(Number(cc.cantidad) * Number(cc.precio_unitario))
            let importe = 0
            if (imp.tipo_factor === 'tasa') {
              importe = round4((base * Number(imp.tasa_cuota || 0)) / 100)
            } else if (imp.tipo_factor === 'cuota') {
              importe = round4(Number(cc.cantidad) * Number(imp.tasa_cuota || 0))
            }
            return {
              concepto_cotizacion_id: cc.id,
              codigo_impuesto: imp.codigo_impuesto,
              tipo_impuesto: imp.tipo_impuesto,
              tipo_factor: imp.tipo_factor,
              tasa_cuota: imp.tasa_cuota,
              base,
              importe
            }
          }),
          { transaction }
        )
        let impuestosSum = 0
        let retencionesSum = 0
        const porCc = new Map()
        for (const imp of creadosImp) {
          const acum = porCc.get(imp.concepto_cotizacion_id) || { traslado: 0, retencion: 0 }
          if (imp.tipo_impuesto === 'retencion') acum.retencion += Number(imp.importe)
          else acum.traslado += Number(imp.importe)
          porCc.set(imp.concepto_cotizacion_id, acum)
        }
        for (const cc of conceptosCotizacionCreados) {
          const acum = porCc.get(cc.id)
          if (!acum) continue
          impuestosSum += acum.traslado
          retencionesSum += acum.retencion
          await ConceptoCotizacion.update(
            {
              impuestos: round4(acum.traslado),
              retenciones: round4(acum.retencion),
              total: round4(Number(cc.total) + acum.traslado - acum.retencion)
            },
            { where: { id: cc.id }, transaction }
          )
        }
        cotizacion.impuestos = round4(impuestosSum)
        cotizacion.retenciones = round4(retencionesSum)
        cotizacion.total = round4(subtotal + impuestosSum - retencionesSum)
        await cotizacion.save({ transaction })
      }
      await writeHistorialOrden(
        'cotizacion',
        cotizacion.id,
        null,
        'seleccionada',
        userId,
        'Cotización interna de solicitud directa',
        transaction
      )
    }
    if (solicitud.estado === 'aprobada') {
      const anterior = solicitud.estado
      solicitud.estado = 'proveedor_seleccionado'
      await solicitud.save({ transaction })
      await writeHistorialOrden(
        'solicitud',
        solicitud.id,
        anterior,
        'proveedor_seleccionado',
        userId,
        'Solicitud directa lista para orden',
        transaction
      )
    }
    return cotizacion
  })

  const conceptosCotizacion = await ConceptoCotizacion.findAll({
    where: { cotizacion_id: cotizacionInterna.id },
    attributes: ['id', 'concepto_solicitud_id', 'cantidad']
  })
  const cantidadPorSolicitud = new Map(
    (data.conceptos || []).map((c) => [Number(c.concepto_solicitud_id), Number(c.cantidad)])
  )
  if ((data.conceptos || []).length) {
    const conocidos = new Set(conceptosCotizacion.map((c) => Number(c.concepto_solicitud_id)))
    const pedidos = (data.conceptos || []).map((c) => Number(c.concepto_solicitud_id))
    if (new Set(pedidos).size !== pedidos.length) {
      throw new ValidationError('No se puede repetir un concepto en la orden directa')
    }
    if (pedidos.some((id) => !conocidos.has(id))) {
      throw new ValidationError('Un concepto indicado no pertenece a la solicitud')
    }
  }
  const ordenCreada = await createOrden(
    {
      cotizacion_id: cotizacionInterna.id,
      fecha_orden: data.fecha_orden,
      fecha_entrega: data.fecha_entrega ?? null,
      metodo_pago_id: data.metodo_pago_id,
      condicion_pago_id: data.condicion_pago_id,
      moneda: data.moneda,
      conceptos: conceptosCotizacion.map((c) => ({
        concepto_cotizacion_id: c.id,
        cantidad: cantidadPorSolicitud.get(Number(c.concepto_solicitud_id)) ?? Number(c.cantidad)
      }))
    },
    userId
  )
  await OrdenCompra.update(
    { metodo_pago_id: data.metodo_pago_id },
    { where: { id: ordenCreada.id } }
  )
  return { ...ordenCreada, metodo_pago_id: data.metodo_pago_id }
}

export async function listOrdenes(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado'],
    allowedSorts: ['id', 'fecha_orden', 'folio'],
    defaultSort: [['id', 'DESC']]
  })

  if (scope.vacio) return { rows: [], count: 0, page, limit }
  const solicitudes = await SolicitudCompra.findAll({
    attributes: ['id'],
    where: { empresa_id: scope.ids }
  })
  const solicitudIds = solicitudes.map((s) => s.id)
  if (!solicitudIds.length) return { rows: [], count: 0, page, limit }
  where.solicitud_id = solicitudIds

  if (query.search) {
    const term = `%${query.search}%`
    // Sin $solicitud.folio$: el count con limit rompe el alias del join (Sequelize)
    const foliosMatch = await SolicitudCompra.findAll({
      attributes: ['id'],
      where: { folio: { [Op.like]: term } }
    })
    where[Op.or] = [{ folio: { [Op.like]: term } }, { solicitud_id: foliosMatch.map((s) => s.id) }]
  }

  const { rows, count } = await OrdenCompra.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: ordenInclude
  })
  return {
    rows: await adjuntarEstatusFactura((rows || []).map((r) => r.toJSON())),
    count,
    page,
    limit
  }
}

export async function updateOrden(id, data, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id })
    await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
    if (orden.estado !== 'borrador') {
      throw new ConflictError('Solo se puede editar una orden en borrador')
    }

    if (data.fecha_orden !== undefined) {
      const vigencia = orden.cotizacion?.fecha_vigencia
      if (vigencia && vigencia < data.fecha_orden) {
        throw new ValidationError(
          'La fecha de la orden excede la vigencia de la cotización seleccionada'
        )
      }
      orden.fecha_orden = data.fecha_orden
    }
    if (data.fecha_entrega !== undefined) orden.fecha_entrega = data.fecha_entrega

    if (data.conceptos) {
      const conceptosPrevios = await ConceptoOrdenCompra.findAll({
        where: { orden_compra_id: orden.id },
        attributes: ['id'],
        transaction
      })
      const previosIds = conceptosPrevios.map((c) => c.id)
      if (previosIds.length) {
        await ConceptoOrdenImpuesto.destroy({
          where: { concepto_orden_id: previosIds },
          transaction
        })
        await ConceptoOrdenCompra.destroy({
          where: { id: previosIds },
          force: true,
          transaction
        })
      }
      const cotizacion = await Cotizacion.findByPk(orden.cotizacion_id, { transaction })
      const totales = await buildConceptosOrden(
        data.conceptos,
        cotizacion,
        orden.id,
        transaction,
        orden.moneda
      )
      Object.assign(orden, totales)
    }

    orden.updated_at = new Date()
    await orden.save({ transaction })
    return getOrden(orden.id, userId, transaction)
  })
}

export async function deleteOrden(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id })
    await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
    if (orden.estado !== 'borrador') {
      throw new ConflictError('Solo se puede eliminar una orden en borrador')
    }
    const conceptos = await ConceptoOrdenCompra.findAll({
      where: { orden_compra_id: orden.id },
      attributes: ['id'],
      transaction
    })
    const conceptoIds = conceptos.map((c) => c.id)
    if (conceptoIds.length) {
      await ConceptoOrdenImpuesto.destroy({
        where: { concepto_orden_id: conceptoIds },
        transaction
      })
      await ConceptoOrdenCompra.destroy({ where: { id: conceptoIds }, force: true, transaction })
    }
    await orden.destroy({ transaction })
    return orden
  })
}

// ============ Aprobaciones multi-nivel + transiciones + compromiso ============

const writeHistorialOrden = (
  entidad,
  entidadId,
  anterior,
  nuevo,
  userId,
  comentario,
  transaction
) =>
  HistorialEstado.create(
    {
      entidad,
      entidad_id: entidadId,
      estado_anterior: anterior,
      estado_nuevo: nuevo,
      usuario_id: userId,
      comentario: comentario ?? null
    },
    { transaction }
  )

// Paridad trg_ordenes_presupuesto_au: libera reserva viva + compromete por distribución
const compromisoPresupuestal = async (orden, userId, transaction) => {
  const [reservas] = await sequelize.query(
    `SELECT presupuesto_id,
       SUM(CASE WHEN tipo = 'reservado' THEN monto
                WHEN tipo = 'liberacion_reserva' THEN -monto ELSE 0 END) AS vivo
     FROM movimientos_presupuesto
     WHERE entidad = 'solicitud' AND entidad_id = :solicitudId
     GROUP BY presupuesto_id
     HAVING vivo > 0`,
    { replacements: { solicitudId: orden.solicitud_id }, transaction }
  )
  for (const fila of reservas) {
    await registrarMovimiento(
      {
        presupuesto_id: fila.presupuesto_id,
        tipo: 'liberacion_reserva',
        entidad: 'solicitud',
        entidad_id: orden.solicitud_id,
        monto: Number(fila.vivo),
        usuario_id: userId,
        comentario: 'Liberacion de reserva al generar la orden'
      },
      transaction
    )
  }

  const conceptosOrden = await ConceptoOrdenCompra.findAll({
    where: { orden_compra_id: orden.id },
    transaction
  })
  const totales = new Map() // presupuestoId -> monto
  for (const conceptoOrden of conceptosOrden) {
    const cc = await ConceptoCotizacion.findByPk(conceptoOrden.concepto_cotizacion_id, {
      transaction
    })
    if (!cc || !cc.concepto_solicitud_id) {
      // paridad trg_ordenes_presupuesto_au: sin cita al renglón de solicitud no hay compromiso posible
      throw new ValidationError(
        'Los conceptos de la orden deben corresponder a conceptos validos de la cotizacion'
      )
    }
    const dists = await DistribucionCentroCosto.findAll({
      where: { concepto_solicitud_id: cc.concepto_solicitud_id },
      transaction
    })
    if (!dists.length) continue
    const baseMonto =
      round4(Number(conceptoOrden.cantidad) * Number(conceptoOrden.precio_unitario)) +
      Number(conceptoOrden.impuestos)
    for (const dist of dists) {
      const monto = baseMonto * Number(orden.tipo_cambio_mxn) * (Number(dist.porcentaje) / 100)
      totales.set(dist.centro_costo_id, (totales.get(dist.centro_costo_id) || 0) + monto)
    }
  }
  const fechaRef = orden.solicitud.fecha_requerida || orden.solicitud.fecha_solicitud
  const anio = Number(String(fechaRef).slice(0, 4))
  const mes = Number(String(fechaRef).slice(5, 7))
  for (const [centroCostoId, monto] of totales) {
    const redondeado = Math.round(monto * 100) / 100
    if (redondeado > 0) {
      await registrarMovimientoPool(
        {
          empresaId: orden.solicitud.empresa_id,
          centroCostoId,
          anio,
          mes,
          tipo: 'comprometido',
          monto: redondeado,
          entidad: 'orden',
          entidad_id: orden.id,
          orden_compra_id: orden.id,
          usuario_id: userId,
          comentario: 'Compromiso presupuestal al generar la orden'
        },
        transaction
      )
    }
  }
}

export async function decidirAprobacion(ordenId, nivel, data, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(ordenId, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id: ordenId })
    await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
    if (!['borrador', 'pendiente_aprobacion'].includes(orden.estado)) {
      throw new ConflictError(
        'Solo se pueden registrar decisiones mientras la orden esta en borrador o pendiente de aprobacion'
      )
    }

    if (orden.estado === 'borrador') {
      const existeNivel = await OrdenAprobacion.findOne({
        where: { orden_compra_id: orden.id, nivel },
        attributes: ['id'],
        transaction
      })
      if (!existeNivel) {
        await OrdenAprobacion.create(
          {
            orden_compra_id: orden.id,
            aprobador_id: orden.elaborado_por || userId,
            nivel,
            estado: 'pendiente'
          },
          { transaction }
        )
      }
    }

    const aprobacion = await OrdenAprobacion.findOne({
      where: { orden_compra_id: orden.id, nivel },
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!aprobacion) throw new NotFoundError('Nivel de aprobacion no encontrado', { nivel })
    if (Number(aprobacion.aprobador_id) !== Number(userId)) {
      throw new ForbiddenError('Solo el aprobador asignado de este nivel puede decidir')
    }
    if (aprobacion.estado !== 'pendiente') {
      throw new ConflictError('La decision de aprobacion no permite esta transicion')
    }

    const [anterioresNoAprobados] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM orden_aprobaciones
       WHERE orden_compra_id = :orden AND nivel < :nivel AND estado <> 'aprobada'`,
      { replacements: { orden: orden.id, nivel }, transaction }
    )
    if (Number(anterioresNoAprobados[0].n) > 0) {
      throw new ConflictError('Primero deben aprobarse los niveles anteriores de la orden')
    }

    aprobacion.estado = data.estado
    aprobacion.fecha_decision = new Date()
    aprobacion.comentario = data.comentario ?? null
    await aprobacion.save({ transaction })
    await writeHistorialOrden(
      'orden_aprobacion',
      aprobacion.id,
      'pendiente',
      data.estado,
      userId,
      data.comentario ?? null,
      transaction
    )

    if (data.estado === 'rechazada') {
      const anterior = orden.estado
      orden.estado = 'rechazada'
      orden.updated_at = new Date()
      await orden.save({ transaction })
      await writeHistorialOrden(
        'orden_compra',
        orden.id,
        anterior,
        'rechazada',
        userId,
        'Aprobacion rechazada',
        transaction
      )
      return getOrden(orden.id, userId, transaction)
    }

    const [pendientes] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM orden_aprobaciones
       WHERE orden_compra_id = :orden AND estado = 'pendiente'`,
      { replacements: { orden: orden.id }, transaction }
    )
    if (Number(pendientes[0].n) === 0) {
      // Última aprobación -> generar + compromiso presupuestal (mismo tx)
      const anterior = orden.estado
      orden.estado = 'generada'
      orden.updated_at = new Date()
      await orden.save({ transaction })
      await writeHistorialOrden(
        'orden_compra',
        orden.id,
        anterior,
        'generada',
        userId,
        'Orden generada',
        transaction
      )
      await compromisoPresupuestal(orden, userId, transaction)

      if (orden.solicitud.estado === 'proveedor_seleccionado') {
        const solicitud = await SolicitudCompra.findByPk(orden.solicitud_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        })
        if (solicitud && solicitud.estado === 'proveedor_seleccionado') {
          solicitud.estado = 'orden_generada'
          solicitud.updated_at = new Date()
          await solicitud.save({ transaction })
          await writeHistorialOrden(
            'solicitud',
            solicitud.id,
            'proveedor_seleccionado',
            'orden_generada',
            userId,
            'Orden de compra generada',
            transaction
          )
        }
      }
    }

    return getOrden(orden.id, userId, transaction)
  })
}

export async function enviarOrden(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id })
    await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
    if (orden.estado !== 'generada') {
      throw new ConflictError('Solo se puede enviar una orden generada')
    }
    const anterior = orden.estado
    orden.estado = 'enviada'
    orden.updated_at = new Date()
    await orden.save({ transaction })
    await writeHistorialOrden(
      'orden_compra',
      orden.id,
      anterior,
      'enviada',
      userId,
      null,
      transaction
    )

    const solicitud = await SolicitudCompra.findByPk(orden.solicitud_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (solicitud && solicitud.estado === 'orden_generada') {
      solicitud.estado = 'enviada_proveedor'
      solicitud.updated_at = new Date()
      await solicitud.save({ transaction })
      await writeHistorialOrden(
        'solicitud',
        solicitud.id,
        'orden_generada',
        'enviada_proveedor',
        userId,
        'Orden enviada al proveedor',
        transaction
      )
    }
    return getOrden(orden.id, userId, transaction)
  })
}

export async function completarOrden(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id })
    await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
    if (orden.estado !== 'enviada') {
      throw new ConflictError('Solo se puede completar una orden enviada')
    }
    // Paridad trg_ordenes_validacion_bu: todas las cantidades recibidas (módulo recepciones)
    const conceptosVivos = await ConceptoOrdenCompra.findAll({
      where: { orden_compra_id: orden.id },
      transaction
    })
    for (const concepto of conceptosVivos) {
      const [rows] = await sequelize.query(
        `SELECT COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
         FROM conceptos_recepcion cr
         JOIN recepciones r ON r.id = cr.recepcion_id
         WHERE cr.concepto_orden_id = :co
           AND r.orden_compra_id = :ord
           AND r.estado <> 'rechazada'
           AND r.deleted_at IS NULL`,
        { replacements: { co: concepto.id, ord: orden.id }, transaction }
      )
      if (Number(rows[0].recibido) < Number(concepto.cantidad)) {
        throw new ValidationError('La orden no tiene todas las cantidades recibidas')
      }
    }
    const anterior = orden.estado
    orden.estado = 'completada'
    orden.updated_at = new Date()
    await orden.save({ transaction })
    await writeHistorialOrden(
      'orden_compra',
      orden.id,
      anterior,
      'completada',
      userId,
      null,
      transaction
    )

    const solicitud = await SolicitudCompra.findByPk(orden.solicitud_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (solicitud && solicitud.estado === 'enviada_proveedor') {
      solicitud.estado = 'completada'
      solicitud.updated_at = new Date()
      await solicitud.save({ transaction })
      await writeHistorialOrden(
        'solicitud',
        solicitud.id,
        'enviada_proveedor',
        'completada',
        userId,
        'Orden completada',
        transaction
      )
    }
    return getOrden(orden.id, userId, transaction)
  })
}

const construirDatosOrden = async (orden) => {
  const condicion = orden.condicion_pago_id
    ? await CondicionPago.findByPk(orden.condicion_pago_id)
    : null
  const empresa = orden.solicitud?.empresa_id
    ? await Empresa.findByPk(orden.solicitud.empresa_id)
    : null
  const empresaRegimen =
    empresa?.regimen_fiscal_id != null
      ? await RegimenFiscal.findByPk(empresa.regimen_fiscal_id, {
          attributes: ['id', 'codigo', 'nombre']
        })
      : null
  const elaborador = orden.elaborado_por
    ? await Usuario.findByPk(orden.elaborado_por, { attributes: ['id', 'nombre_completo'] })
    : null
  const aprobacionAprobada = (orden.aprobaciones || []).find((a) => a.estado === 'aprobada')
  return {
    folio: orden.folio,
    estado: orden.estado,
    fechaOrden: orden.fecha_orden,
    fechaEntrega: orden.fecha_entrega || null,
    fechaRequerida: orden.solicitud?.fecha_requerida || null,
    solicitudFolio: orden.solicitud?.folio || null,
    empresa: empresa
      ? {
          nombre: empresa.razon_social || empresa.nombre,
          rfc: empresa.rfc || null,
          regimenFiscal: empresaRegimen
            ? `${empresaRegimen.codigo} — ${empresaRegimen.nombre}`
            : null
        }
      : null,
    proveedor: orden.proveedor.razon_social,
    proveedorDetalle: orden.proveedor,
    condicion: condicion?.nombre || orden.solicitud?.condicionPago?.nombre || null,
    metodoPago: orden.metodoPago?.nombre || orden.solicitud?.metodoPago?.nombre || null,
    temporada: orden.solicitud?.temporada?.temporada || null,
    cotizacionNumero: orden.cotizacion?.numero_cotizacion || null,
    cotizacionVigencia: orden.cotizacion?.fecha_vigencia || null,
    tipoCambio: orden.tipo_cambio_mxn,
    elaboradoPor: elaborador?.nombre_completo || null,
    aprobadoPor: aprobacionAprobada?.aprobador?.nombre_completo || null,
    moneda: orden.moneda,
    conceptos: (orden.conceptos || []).map((c) => ({
      descripcion: c.descripcion,
      unidad: c.unidadMedida?.nombre || c.unidadMedida?.codigo || null,
      cantidad: c.cantidad,
      precioUnitario: c.precio_unitario,
      impuestos: c.impuestos,
      retenciones: c.retenciones,
      total: c.total
    })),
    subtotal: orden.subtotal,
    impuestos: orden.impuestos,
    retenciones: orden.retenciones,
    total: orden.total
  }
}

export async function getOrdenPdf(ordenId, userId) {
  const orden = await getOrden(ordenId, userId)
  const data = await construirDatosOrden(orden)
  const pdf = await generarOrdenPdf(data)
  return { folio: orden.folio, pdf }
}

export async function enviarOrdenProveedor(ordenId, userId) {
  const orden = await getOrden(ordenId, userId)
  if (!['generada', 'enviada'].includes(orden.estado)) {
    throw new ConflictError('Solo se puede enviar la orden en estado generada o enviada')
  }
  if (
    orden.solicitud?.requiere_cotizacion === false &&
    (!orden.metodo_pago_id || !orden.condicion_pago_id || !orden.moneda)
  ) {
    throw new ValidationError(
      'La orden directa requiere método de pago, condición de pago y moneda antes de enviarse al proveedor'
    )
  }
  if (!orden.proveedor?.correo) {
    throw new ValidationError('El proveedor no tiene correo registrado')
  }

  const data = await construirDatosOrden(orden)

  const pdf = await generarOrdenPdf(data)
  // Lock de la orden durante el envío: dos clics concurrentes se serializan (sin correos duplicados)
  return await sequelize.transaction(async (transaction) => {
    const ordenBloqueada = await OrdenCompra.findByPk(orden.id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!ordenBloqueada || !['generada', 'enviada'].includes(ordenBloqueada.estado)) {
      throw new ConflictError('Solo se puede enviar la orden en estado generada o enviada')
    }
    let resultado
    try {
      resultado = await enviarCorreo({
        type: 'ordenCompra',
        email: orden.proveedor.correo,
        folio: orden.folio,
        nombre: orden.proveedor.razon_social,
        data,
        attachments: [{ filename: `OrdenCompra-${orden.folio}.pdf`, content: pdf }]
      })
    } catch (error) {
      throw new InternalServerError(`No se pudo enviar el correo al proveedor: ${error.message}`)
    }

    try {
      await sequelize.transaction({ transaction }, async (transaction) => {
        // Correo enviado desde `generada` ⇒ la orden queda `enviada` automáticamente
        // (mismo efecto que Marcar enviada manual, que sigue para envíos fuera del sistema).
        if (orden.estado === 'generada') {
          const ordenLock = await OrdenCompra.findByPk(orden.id, {
            transaction,
            lock: transaction.LOCK.UPDATE
          })
          if (ordenLock && ordenLock.estado === 'generada') {
            ordenLock.estado = 'enviada'
            ordenLock.updated_at = new Date()
            await ordenLock.save({ transaction })
            await writeHistorialOrden(
              'orden_compra',
              orden.id,
              'generada',
              'enviada',
              userId,
              'Correo enviado al proveedor',
              transaction
            )
            const solicitud = await SolicitudCompra.findByPk(ordenLock.solicitud_id, {
              transaction,
              lock: transaction.LOCK.UPDATE
            })
            if (solicitud && solicitud.estado === 'orden_generada') {
              solicitud.estado = 'enviada_proveedor'
              solicitud.updated_at = new Date()
              await solicitud.save({ transaction })
              await writeHistorialOrden(
                'solicitud',
                solicitud.id,
                'orden_generada',
                'enviada_proveedor',
                userId,
                'Orden enviada al proveedor',
                transaction
              )
            }
            return
          }
        }
        await writeHistorialOrden(
          'orden_compra',
          orden.id,
          orden.estado,
          orden.estado,
          userId,
          'Correo enviado al proveedor',
          transaction
        )
      })
    } catch (error) {
      // el correo ya salió: no fallar la petición ni provocar reenvíos
      logger.error('Historial de correo al proveedor no registrado', {
        ordenId: orden.id,
        error: error.message
      })
    }
    return { success: true, messageId: resultado.messageId }
  })
}

export async function cancelarOrden(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id })
    await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
    if (!['borrador', 'pendiente_aprobacion'].includes(orden.estado)) {
      throw new ConflictError(
        'Solo se puede cancelar una orden en borrador o pendiente de aprobacion'
      )
    }
    const anterior = orden.estado
    orden.estado = 'cancelada'
    orden.updated_at = new Date()
    await orden.save({ transaction })
    await writeHistorialOrden(
      'orden_compra',
      orden.id,
      anterior,
      'cancelada',
      userId,
      null,
      transaction
    )
    return getOrden(orden.id, userId, transaction)
  })
}

export async function ordenesOpcionesSolicitudes(userId) {
  const scope = await empresaScope(userId, undefined)
  if (scope.vacio) return []

  const solicitudes = await SolicitudCompra.findAll({
    where: {
      empresa_id: scope.ids,
      estado: { [Op.in]: ['proveedor_seleccionado', 'aprobada'] }
    },
    attributes: [
      'id',
      'folio',
      'empresa_id',
      'requiere_cotizacion',
      'proveedor_id',
      'fecha_solicitud',
      'temporada_id',
      'metodo_pago_id',
      'condicion_pago_id'
    ],
    include: [
      { model: Temporada, as: 'temporada', attributes: ['id', 'temporada'] },
      { model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre'] },
      { model: MetodoPago, as: 'metodoPago', attributes: ['id', 'nombre'] }
    ],
    order: [['id', 'DESC']]
  })
  if (!solicitudes.length) return []
  const solicitudIds = solicitudes.map((s) => s.id)

  // Cotizaciones seleccionadas de esas solicitudes
  const hoy = new Date().toISOString().slice(0, 10)
  const quotes = await Cotizacion.findAll({
    where: {
      solicitud_id: solicitudIds,
      estado: 'seleccionada',
      // vigentes: sin fecha o no vencidas (evita entradas muertas que harían400)
      [Op.or]: [{ fecha_vigencia: null }, { fecha_vigencia: { [Op.gte]: hoy } }]
    },
    attributes: [
      'id',
      'solicitud_id',
      'proveedor_id',
      'numero_cotizacion',
      'moneda',
      'decimales_moneda',
      'tipo_cambio_mxn',
      'condicion_pago_id',
      'fecha_cotizacion',
      'fecha_vigencia'
    ],
    include: [
      {
        model: Proveedor,
        as: 'proveedor',
        attributes: ['id', 'razon_social']
      },
      {
        model: CondicionPago,
        as: 'condicionPago',
        attributes: ['id', 'nombre']
      }
    ]
  })
  // Excluir solicitudes con orden activa (evita entradas que harían409)
  const conOrden = await OrdenCompra.findAll({
    where: {
      solicitud_id: solicitudIds,
      estado: { [Op.notIn]: ['cancelada', 'rechazada'] }
    },
    attributes: ['solicitud_id']
  })
  const bloqueadas = new Set(conOrden.map((o) => o.solicitud_id))
  const quotesValidas = quotes.filter((q) => !bloqueadas.has(q.solicitud_id))
  const quoteIds = quotesValidas.map((q) => q.id)

  const conceptos = await ConceptoCotizacion.findAll({
    where: { cotizacion_id: quoteIds },
    attributes: [
      'id',
      'cotizacion_id',
      'concepto_solicitud_id',
      'descripcion',
      'cantidad',
      'tipo_concepto',
      'producto_id',
      'servicio_id',
      'precio_unitario',
      'unidad_medida_id'
    ],
    include: [{ model: ConceptoCotizacionImpuesto, as: 'impuestosDetalle' }]
  })

  const solicitudesPorId = new Map(solicitudes.map((s) => [s.id, s]))
  const conceptosPorQuote = new Map()
  for (const concepto of conceptos) {
    const key = concepto.cotizacion_id
    if (!conceptosPorQuote.has(key)) conceptosPorQuote.set(key, [])
    conceptosPorQuote.get(key).push(concepto.toJSON())
  }

  const resultado = quotesValidas.map((quote) => {
    const solicitud = solicitudesPorId.get(quote.solicitud_id)
    return {
      solicitud_id: quote.solicitud_id,
      folio: solicitud.folio,
      empresa_id: solicitud.empresa_id,
      proveedor: quote.proveedor,
      temporada: solicitud.temporada?.temporada || null,
      metodo_pago_id: solicitud.metodo_pago_id || null,
      metodo_pago_nombre: solicitud.metodoPago?.nombre || null,
      condicion_pago: solicitud.condicionPago?.nombre || null,
      fecha: quote.fecha_cotizacion || solicitud.fecha_solicitud,
      cotizacion: {
        id: quote.id,
        numero_cotizacion: quote.numero_cotizacion,
        moneda: quote.moneda,
        decimales_moneda: quote.decimales_moneda,
        tipo_cambio_mxn: quote.tipo_cambio_mxn,
        condicion_pago_id: quote.condicion_pago_id,
        condicion_pago: quote.condicionPago?.nombre || null,
        fecha_vigencia: quote.fecha_vigencia
      },
      conceptos: conceptosPorQuote.get(quote.id) || []
    }
  })

  const directas = solicitudes.filter(
    (s) =>
      !s.requiere_cotizacion &&
      s.proveedor_id != null &&
      !bloqueadas.has(s.id) &&
      !quotesValidas.some((q) => q.solicitud_id === s.id)
  )
  if (directas.length) {
    const conceptosSol = await ConceptoSolicitud.findAll({
      where: { solicitud_id: directas.map((s) => s.id) },
      attributes: [
        'id',
        'solicitud_id',
        'descripcion',
        'cantidad',
        'tipo_concepto',
        'producto_id',
        'servicio_id',
        'precio_estimado',
        'unidad_medida_id',
        'moneda_estimacion'
      ],
      include: [{ model: ConceptoSolicitudImpuesto, as: 'impuestosDetalle' }]
    })
    const proveedores = await Proveedor.findAll({
      where: { id: [...new Set(directas.map((s) => s.proveedor_id))] },
      attributes: ['id', 'razon_social']
    })
    const proveedorPorId = new Map(proveedores.map((p) => [p.id, p]))
    const conceptosPorSolicitud = new Map()
    for (const c of conceptosSol) {
      const key = c.solicitud_id
      if (!conceptosPorSolicitud.has(key)) conceptosPorSolicitud.set(key, [])
      conceptosPorSolicitud.get(key).push({
        id: c.id,
        descripcion: c.descripcion,
        cantidad: Number(c.cantidad),
        tipo_concepto: c.tipo_concepto,
        producto_id: c.producto_id,
        servicio_id: c.servicio_id,
        precio_unitario: Number(c.precio_estimado || 0),
        moneda_estimacion: c.moneda_estimacion || 'MXN',
        unidad_medida_id: c.unidad_medida_id,
        impuestosDetalle: (c.impuestosDetalle || []).map((i) => i.toJSON())
      })
    }
    resultado.push(
      ...directas.map((s) => ({
        solicitud_id: s.id,
        folio: s.folio,
        empresa_id: s.empresa_id,
        proveedor: proveedorPorId.get(s.proveedor_id) || null,
        temporada: s.temporada?.temporada || null,
        metodo_pago_id: s.metodo_pago_id || null,
        metodo_pago_nombre: s.metodoPago?.nombre || null,
        condicion_pago: s.condicionPago?.nombre || null,
        fecha: s.fecha_solicitud,
        moneda: conceptosPorSolicitud.get(s.id)?.[0]?.moneda_estimacion || 'MXN',
        cotizacion: null,
        es_directa: true,
        conceptos: conceptosPorSolicitud.get(s.id) || []
      }))
    )
  }
  return resultado
}

export async function ordenesAprobadoresOpciones(empresaId, userId) {
  await assertEmpresaAsignada(empresaId, userId)
  return Usuario.findAll({
    where: { activo: true },
    attributes: ['id', 'usuario', 'nombre_completo'],
    include: [
      {
        model: Empresa,
        as: 'empresas',
        where: { id: empresaId },
        required: true,
        attributes: []
      },
      {
        model: Rol,
        as: 'rol',
        required: true,
        include: [
          {
            model: Permiso,
            as: 'permisos',
            where: { nombre: 'ordenes:aprobar' },
            required: true,
            attributes: []
          }
        ]
      }
    ],
    order: [['nombre_completo', 'ASC']]
  })
}
