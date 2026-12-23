import { Op, Transaction } from 'sequelize'
import sequelize from '../../../db/db.js'
import { FacturaProveedor } from '../../../models/facturas_proveedor.js'
import { ConceptoFactura } from '../../../models/conceptos_factura.js'
import { ConceptoFacturaImpuesto } from '../../../models/conceptos_factura_impuestos.js'
import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Usuario } from '../../../models/usuarios.js'
import { ConceptoOrdenCompra } from '../../../models/conceptos_orden_compra.js'
import { ConceptoOrdenImpuesto } from '../../../models/conceptos_orden_impuestos.js'
import { ConceptoCotizacion } from '../../../models/conceptos_cotizacion.js'
import { DistribucionCentroCosto } from '../../../models/distribuciones_centro_costo.js'
import { PresupuestoCentroCosto } from '../../../models/presupuestos_centro_costo.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError
} from '../../../shared/utils/CustomError.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { calcularLinea, calcularTotales, round2, round4 } from './facturas.calc.js'
import {
  assertPresupuestoConfigurado,
  registrarMovimiento,
  registrarConversionRealPool
} from './presupuestos.service.js'
import { AplicacionPago } from '../../../models/aplicaciones_pago.js'
import { FacturaDocumento } from '../../../models/factura_documentos.js'
import { Pago } from '../../../models/pagos.js'
import { CentroCosto } from '../../../models/centros_costos.js'
import { Empresa } from '../../../models/empresas.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { MetodoPagoClaveSat } from '../../../models/metodos_pago_claves_sat.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { assertCantidadPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'

const assertRegimenExiste = async (regimenId) => {
  if (regimenId == null) return
  const regimen = await RegimenFiscal.findByPk(regimenId)
  if (!regimen || !regimen.activo) {
    throw new ValidationError('El régimen fiscal no existe o está inactivo')
  }
}

const assertCondicionActivaSiExiste = async (condicionPagoId) => {
  if (condicionPagoId == null) return
  const condicion = await CondicionPago.findByPk(condicionPagoId)
  if (!condicion || !condicion.activo) {
    throw new ValidationError('La condición de pago no existe o está inactiva')
  }
}

const facturaInclude = [
  {
    model: Proveedor,
    as: 'proveedor',
    attributes: ['id', 'razon_social', 'rfc']
  },
  { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
  {
    model: RegimenFiscal,
    as: 'regimenFiscalEmisor',
    attributes: ['id', 'codigo', 'nombre', 'tipo_persona']
  },
  {
    model: RegimenFiscal,
    as: 'regimenFiscalReceptor',
    attributes: ['id', 'codigo', 'nombre', 'tipo_persona']
  },
  {
    model: OrdenCompra,
    as: 'ordenCompra',
    attributes: [
      'id',
      'folio',
      'estado',
      'moneda',
      'tipo_cambio_mxn',
      'metodo_pago_id',
      'condicion_pago_id',
      'facturacion_cerrada_en'
    ],
    include: [
      { model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre', 'dias_credito'] },
      {
        model: MetodoPago,
        as: 'metodoPago',
        attributes: ['id', 'nombre'],
        include: [{ model: MetodoPagoClaveSat, as: 'clavesSat', attributes: ['clave_sat'] }]
      }
    ]
  },
  {
    model: Usuario,
    as: 'revisador',
    attributes: ['id', 'nombre_completo']
  },
  {
    model: ConceptoFactura,
    as: 'conceptos',
    include: [
      { model: ConceptoFacturaImpuesto, as: 'impuestosDetalle' },
      {
        model: ConceptoOrdenCompra,
        as: 'conceptoOrden',
        attributes: ['id', 'descripcion', 'cantidad', 'concepto_cotizacion_id', 'unidad_medida_id'],
        include: [
          {
            model: UnidadMedida,
            as: 'unidadMedida',
            attributes: ['permite_decimales']
          }
        ]
      }
    ]
  },
  {
    model: AplicacionPago,
    as: 'aplicacionesPago',
    attributes: ['id', 'pago_id', 'factura_id', 'monto_aplicado'],
    include: [{ model: Pago, as: 'pago', attributes: ['id', 'folio', 'estado'] }]
  }
]

const documentosInclude = [
  {
    model: FacturaDocumento,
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

// Pagado/saldo derivados de aplicaciones a pagos no cancelados (4 decimales, como el total)
const conSaldo = (facturaJson) => {
  const aplicado = round4(
    (facturaJson.aplicacionesPago || [])
      .filter((a) => a.pago && a.pago.estado !== 'cancelado')
      .reduce((acc, a) => acc + Number(a.monto_aplicado), 0)
  )
  return {
    ...facturaJson,
    aplicado,
    saldo: round4(Number(facturaJson.total) - aplicado)
  }
}

const getUserEmpresa = async (empresaId, userId) => {
  await assertEmpresaAsignada(empresaId, userId)
}

const cargarOrdenConSolicitud = async (ordenId, transaction, lock = true) => {
  const orden = await OrdenCompra.findByPk(ordenId, {
    include: [
      {
        model: SolicitudCompra,
        as: 'solicitud',
        attributes: ['id', 'empresa_id', 'fecha_solicitud', 'fecha_requerida']
      }
    ],
    transaction,
    lock: lock ? transaction.LOCK.UPDATE : undefined
  })
  if (!orden) throw new NotFoundError('Orden no encontrada', { id: ordenId })
  return orden
}

const validarFacturaContraOrden = (data, orden) => {
  if (Number(data.empresa_id) !== Number(orden.solicitud.empresa_id)) {
    throw new ValidationError('La empresa de la factura no coincide con la orden')
  }
  if (Number(data.proveedor_id) !== Number(orden.proveedor_id)) {
    throw new ValidationError('El proveedor de la factura no coincide con la orden')
  }
  if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
    throw new ConflictError('Solo se pueden facturar ordenes generadas, enviadas o completadas')
  }
  if (orden.facturacion_cerrada_en) {
    throw new ConflictError('La facturacion de la orden ya fue cerrada')
  }
}

const crearLineasCalculadas = async (orden, lineas, transaction) => {
  if (!Array.isArray(lineas) || lineas.length === 0) return []
  const ids = lineas.map((linea) => linea.concepto_orden_id)
  if (new Set(ids).size !== ids.length) {
    throw new ValidationError('No se puede repetir un concepto en la factura')
  }
  const conceptosOrden = await ConceptoOrdenCompra.findAll({
    where: { id: ids, orden_compra_id: orden.id },
    include: [{ model: ConceptoOrdenImpuesto, as: 'impuestosDetalle' }],
    transaction
  })
  if (conceptosOrden.length !== ids.length) {
    throw new ValidationError('Los conceptos deben pertenecer a la orden')
  }
  const porId = new Map(conceptosOrden.map((concepto) => [concepto.id, concepto]))
  const unidadesPorId = new Map()
  const unidadIds = [...new Set(conceptosOrden.map((c) => c.unidad_medida_id).filter(Boolean))]
  if (unidadIds.length) {
    const unidades = await UnidadMedida.findAll({ where: { id: unidadIds }, transaction })
    for (const unidad of unidades) unidadesPorId.set(unidad.id, unidad)
  }
  const [recibidoPorConcepto, comprometidoPorConcepto] = await Promise.all([
    recibidoPorConceptoOrden(ids, transaction),
    comprometidoPorConceptoOrden(ids, transaction)
  ])
  return lineas.map((linea) => {
    const conceptoOrden = porId.get(linea.concepto_orden_id)
    assertCantidadPorUnidad(
      {
        nombre: conceptoOrden.descripcion,
        unidadMedida: unidadesPorId.get(conceptoOrden.unidad_medida_id) || null
      },
      linea.cantidad
    )
    if (Number(linea.cantidad) > Number(conceptoOrden.cantidad)) {
      throw new ValidationError('La cantidad facturada excede la cantidad ordenada')
    }
    const pendiente = Math.max(
      0,
      Math.min(Number(conceptoOrden.cantidad), recibidoPorConcepto.get(conceptoOrden.id) || 0) -
        (comprometidoPorConcepto.get(conceptoOrden.id) || 0)
    )
    if (round4(Number(linea.cantidad)) > round4(pendiente)) {
      throw new ValidationError(
        `La cantidad facturada excede la pendiente del concepto "${conceptoOrden.descripcion}" (pendiente ${pendiente})`
      )
    }
    // Los impuestos se definen en la orden: la factura nunca los modifica,
    // se derivan siempre de los impuestos de la orden (se ignora el payload).
    return calcularLinea(
      { ...linea, impuestosDetalle: [] },
      { impuestosOC: conceptoOrden.impuestosDetalle || [] }
    )
  })
}

const persistirLineas = async (facturaId, lineas, transaction) => {
  const now = new Date()
  // tipo_factor autoritativo desde los impuestos de la OC (por id); el detalle
  // calculado también lo trae, se usa como respaldo si no hay match en OC.
  const impuestoIds = [
    ...new Set(
      lineas.flatMap((linea) =>
        (linea.impuestosDetalle || []).map((i) => i.concepto_orden_impuesto_id).filter(Boolean)
      )
    )
  ]
  const factorPorImpuestoId = new Map()
  if (impuestoIds.length) {
    const impuestosOC = await ConceptoOrdenImpuesto.findAll({
      where: { id: impuestoIds },
      attributes: ['id', 'tipo_factor'],
      transaction
    })
    for (const impuestoOC of impuestosOC) {
      factorPorImpuestoId.set(impuestoOC.id, impuestoOC.tipo_factor)
    }
  }
  for (const linea of lineas) {
    // Dedupe por (codigo, naturaleza) = (tipo_impuesto, naturaleza) del detalle:
    // el unique de la tabla es (concepto_factura_id, tipo_impuesto, naturaleza).
    const detalleUnico = new Map()
    for (const impuesto of linea.impuestosDetalle || []) {
      const clave = `${impuesto.tipo_impuesto}|${impuesto.naturaleza ?? 'traslado'}`
      const previo = detalleUnico.get(clave)
      if (previo) {
        previo.importe = round4(Number(previo.importe) + Number(impuesto.importe))
      } else {
        detalleUnico.set(clave, {
          ...impuesto,
          tipo_factor:
            factorPorImpuestoId.get(impuesto.concepto_orden_impuesto_id) ??
            impuesto.tipo_factor ??
            (impuesto.exento ? 'exento' : 'tasa')
        })
      }
    }
    const detalle = [...detalleUnico.values()]
    const concepto = await ConceptoFactura.create(
      {
        factura_id: facturaId,
        concepto_orden_id: linea.concepto_orden_id,
        // FK legacy de un solo impuesto: solo se fija si el grupo deduplicado es único;
        // con varios impuestos no se atribuye al primero (sería engañoso).
        concepto_orden_impuesto_id:
          detalle.length === 1 ? (detalle[0].concepto_orden_impuesto_id ?? null) : null,
        cantidad: linea.cantidad,
        precio_unitario: linea.precio_unitario,
        impuestos: linea.traslado,
        base: linea.base,
        importe: linea.importe,
        traslado: linea.traslado,
        retencion: linea.retencion,
        impuesto_id: null,
        created_at: now,
        updated_at: now
      },
      { transaction }
    )
    if (detalle.length) {
      await ConceptoFacturaImpuesto.bulkCreate(
        detalle.map((impuesto) => ({
          ...impuesto,
          concepto_factura_id: concepto.id,
          created_at: now,
          updated_at: now
        })),
        { transaction }
      )
    }
  }
}

const borrarLineas = async (facturaId, transaction) => {
  const conceptos = await ConceptoFactura.findAll({
    where: { factura_id: facturaId },
    attributes: ['id'],
    transaction
  })
  const ids = conceptos.map((concepto) => concepto.id)
  if (ids.length) {
    await ConceptoFacturaImpuesto.destroy({
      where: { concepto_factura_id: ids },
      force: true,
      transaction
    })
    await ConceptoFactura.destroy({ where: { id: ids }, force: true, transaction })
  }
}

const escribirHistorialFactura = (facturaId, anterior, nuevo, userId, comentario, transaction) =>
  HistorialEstado.create(
    {
      entidad: 'factura_proveedor',
      entidad_id: null,
      entidad_uuid: facturaId,
      estado_anterior: anterior,
      estado_nuevo: nuevo,
      usuario_id: userId,
      comentario: comentario ?? null
    },
    { transaction }
  )

const distribucionesPorConceptoCotizacion = async (conceptoCotizacionIds, transaction) => {
  const porConceptoCotizacion = new Map()
  const ids = [...new Set((conceptoCotizacionIds || []).filter(Boolean))]
  if (!ids.length) return porConceptoCotizacion
  const cotizaciones = await ConceptoCotizacion.findAll({
    where: { id: { [Op.in]: ids } },
    attributes: ['id', 'concepto_solicitud_id'],
    transaction
  })
  const solPorCot = new Map(cotizaciones.map((c) => [c.id, c.concepto_solicitud_id]))
  const solIds = [...new Set(solPorCot.values())]
  if (!solIds.length) return porConceptoCotizacion
  const dists = await DistribucionCentroCosto.findAll({
    where: { concepto_solicitud_id: { [Op.in]: solIds } },
    attributes: ['concepto_solicitud_id', 'centro_costo_id', 'porcentaje'],
    include: [{ model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] }],
    order: [['centro_costo_id', 'ASC']],
    transaction
  })
  const porSolicitud = new Map()
  for (const d of dists) {
    const entry = {
      centro_costo_id: d.centro_costo_id,
      clave: d.centroCosto?.clave ?? null,
      nombre: d.centroCosto?.nombre ?? null,
      porcentaje: Number(d.porcentaje)
    }
    porSolicitud.set(d.concepto_solicitud_id, [
      ...(porSolicitud.get(d.concepto_solicitud_id) || []),
      entry
    ])
  }
  for (const [cotId, solId] of solPorCot) {
    porConceptoCotizacion.set(cotId, porSolicitud.get(solId) || [])
  }
  return porConceptoCotizacion
}

const facturaCargada = async (id, userId, transaction) => {
  const factura = await FacturaProveedor.findByPk(id, {
    include: [...facturaInclude, ...documentosInclude],
    order: [[{ model: FacturaDocumento, as: 'documentos' }, 'created_at', 'ASC']],
    transaction
  })
  if (!factura) throw new NotFoundError('Factura no encontrada', { id })
  await getUserEmpresa(factura.empresa_id, userId)
  const historial = await HistorialEstado.findAll({
    where: { entidad: 'factura_proveedor', entidad_uuid: factura.id },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })
  const json = factura.toJSON()
  const conceptoOrdenIds = (json.conceptos || []).map((c) => c.concepto_orden_id).filter(Boolean)
  const comprometidoPorConcepto = await comprometidoPorConceptoOrden(conceptoOrdenIds, transaction)
  const recibidoPorConcepto = await recibidoPorConceptoOrden(conceptoOrdenIds, transaction)
  const distPorCot = await distribucionesPorConceptoCotizacion(
    (json.conceptos || []).map((c) => c.conceptoOrden?.concepto_cotizacion_id),
    transaction
  )
  json.conceptos = (json.conceptos || []).map((c) => ({
    ...c,
    cantidad_recibida: c.concepto_orden_id
      ? Number(recibidoPorConcepto.get(c.concepto_orden_id) || 0)
      : Number(c.cantidad),
    cantidad_pendiente: c.concepto_orden_id
      ? Math.max(
          0,
          round4(
            Math.min(
              Number(c.conceptoOrden?.cantidad ?? 0),
              recibidoPorConcepto.get(c.concepto_orden_id) || 0
            ) -
              Math.max(
                0,
                (comprometidoPorConcepto.get(c.concepto_orden_id) || 0) -
                  (['aprobada', 'pendiente_revision'].includes(json.estado)
                    ? Number(c.cantidad || 0)
                    : 0)
              )
          )
        )
      : Number(c.cantidad),
    distribuciones: (distPorCot.get(c.conceptoOrden?.concepto_cotizacion_id) || []).map((d) => ({
      ...d,
      monto: round4((Number(c.importe || 0) * d.porcentaje) / 100)
    }))
  }))
  return { ...conSaldo(json), historial }
}

export async function getFactura(id, userId, transaction) {
  return facturaCargada(id, userId, transaction)
}

export async function listFacturas(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado', 'orden_compra_id'],
    allowedSorts: ['created_at', 'fecha_emision', 'fecha_vencimiento', 'folio', 'total'],
    defaultSort: [
      ['created_at', 'DESC'],
      ['id', 'DESC']
    ]
  })
  if (scope.vacio) return { rows: [], count: 0, page, limit }

  where.empresa_id = scope.ids
  if (query.orden_compra_id !== undefined && query.orden_compra_id !== '') {
    const ordenId = Number(query.orden_compra_id)
    if (!Number.isInteger(ordenId) || ordenId <= 0) {
      throw new ValidationError('Filtro orden_compra_id invalido')
    }
    where.orden_compra_id = ordenId
  }
  if (query.search) {
    const search = `%${String(query.search).trim()}%`
    where[Op.or] = [
      { serie: { [Op.like]: search } },
      { folio: { [Op.like]: search } },
      { uuid_cfdi: { [Op.like]: search } },
      { '$proveedor.razon_social$': { [Op.like]: search } }
    ]
  }

  // Paginar IDs primero (sin joins a conceptos/aplicaciones que multiplican filas):
  // el limit/offset de findAndCountAll con subQuery:false recortaba filas del JOIN.
  // El join a proveedor solo hace falta para buscar por razón social.
  const includeBusqueda = query.search
    ? [{ model: Proveedor, as: 'proveedor', attributes: ['id'] }]
    : []
  const count = await FacturaProveedor.count({
    where,
    include: includeBusqueda,
    distinct: true
  })
  const paginaIds = await FacturaProveedor.findAll({
    where,
    attributes: ['id'],
    include: includeBusqueda,
    order,
    limit,
    offset,
    distinct: true
  })
  const ids = paginaIds.map((r) => r.id)
  const rows = ids.length
    ? await FacturaProveedor.findAll({
        where: { id: { [Op.in]: ids } },
        include: facturaInclude,
        order
      })
    : []
  const porId = new Map(rows.map((r) => [r.id, r]))
  const ordenadas = ids.map((id) => porId.get(id)).filter(Boolean)
  return { rows: ordenadas.map((r) => conSaldo(r.toJSON())), count, page, limit }
}

const comprometidoPorConceptoOrden = async (conceptoIds, transaction) => {
  const comprometidoPorConcepto = new Map()
  if (!conceptoIds.length) return comprometidoPorConcepto
  const rows = await ConceptoFactura.findAll({
    where: { concepto_orden_id: { [Op.in]: conceptoIds } },
    attributes: ['concepto_orden_id', 'cantidad'],
    include: [
      {
        model: FacturaProveedor,
        as: 'factura',
        attributes: ['estado'],
        where: { estado: { [Op.in]: ['aprobada', 'pendiente_revision'] } }
      }
    ],
    transaction
  })
  for (const row of rows) {
    const id = row.concepto_orden_id
    comprometidoPorConcepto.set(
      id,
      round4((comprometidoPorConcepto.get(id) || 0) + Number(row.cantidad))
    )
  }
  return comprometidoPorConcepto
}

const recibidoPorConceptoOrden = async (conceptoIds, transaction) => {
  const recibidoPorConcepto = new Map()
  if (!conceptoIds.length) return recibidoPorConcepto
  const [rows] = await sequelize.query(
    `SELECT cr.concepto_orden_id, COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE cr.concepto_orden_id IN (:ids)
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
     GROUP BY cr.concepto_orden_id`,
    { replacements: { ids: conceptoIds }, transaction }
  )
  for (const row of rows) recibidoPorConcepto.set(row.concepto_orden_id, Number(row.recibido))
  return recibidoPorConcepto
}

export async function opcionesOrdenes(userId) {
  const scope = await empresaScope(userId)
  if (scope.vacio) return []
  const ordenes = await OrdenCompra.findAll({
    where: {
      estado: { [Op.in]: ['generada', 'enviada', 'completada'] },
      facturacion_cerrada_en: null
    },
    attributes: [
      'id',
      'folio',
      'estado',
      'moneda',
      'tipo_cambio_mxn',
      'metodo_pago_id',
      'condicion_pago_id',
      'fecha_orden'
    ],
    include: [
      { model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre', 'dias_credito'] },
      {
        model: MetodoPago,
        as: 'metodoPago',
        attributes: ['id', 'nombre'],
        include: [{ model: MetodoPagoClaveSat, as: 'clavesSat', attributes: ['clave_sat'] }]
      },
      {
        model: SolicitudCompra,
        as: 'solicitud',
        attributes: ['id', 'folio', 'empresa_id'],
        required: true,
        where: { empresa_id: scope.ids },
        include: [
          {
            model: Empresa,
            as: 'empresa',
            attributes: ['id', 'regimen_fiscal_id'],
            include: [
              {
                model: RegimenFiscal,
                as: 'regimenFiscal',
                attributes: ['id', 'codigo', 'nombre']
              }
            ]
          }
        ]
      },
      {
        model: Proveedor,
        as: 'proveedor',
        attributes: ['id', 'razon_social', 'regimen_fiscal_id'],
        include: [
          {
            model: RegimenFiscal,
            as: 'regimenFiscal',
            attributes: ['id', 'codigo', 'nombre']
          }
        ]
      },
      {
        model: ConceptoOrdenCompra,
        as: 'conceptos',
        attributes: ['id', 'descripcion', 'cantidad', 'precio_unitario', 'concepto_cotizacion_id'],
        include: [
          {
            model: UnidadMedida,
            as: 'unidadMedida',
            attributes: ['permite_decimales']
          },
          {
            model: ConceptoOrdenImpuesto,
            as: 'impuestosDetalle',
            attributes: [
              'id',
              'codigo_impuesto',
              'tipo_impuesto',
              'tipo_factor',
              'tasa_cuota',
              'base',
              'importe'
            ]
          }
        ]
      }
    ],
    order: [['id', 'DESC']]
  })
  const conceptoIds = ordenes.flatMap((orden) => (orden.conceptos || []).map((c) => c.id))
  const comprometidoPorConcepto = await comprometidoPorConceptoOrden(conceptoIds)
  const recibidoPorConcepto = await recibidoPorConceptoOrden(conceptoIds)
  const distPorCot = await distribucionesPorConceptoCotizacion(
    ordenes.flatMap((orden) => (orden.conceptos || []).map((c) => c.concepto_cotizacion_id))
  )
  const opciones = ordenes.map((orden) => ({
    id: orden.id,
    folio: orden.folio,
    estado: orden.estado,
    moneda: orden.moneda,
    tipo_cambio_mxn: Number(orden.tipo_cambio_mxn),
    metodo_pago_id: orden.metodo_pago_id || null,
    metodo_pago_nombre: orden.metodoPago?.nombre || null,
    metodo_claves_sat: (orden.metodoPago?.clavesSat || []).map((c) => c.clave_sat),
    condicion_pago: orden.condicionPago?.nombre || null,
    condicion_dias_credito: orden.condicionPago?.dias_credito ?? null,
    fecha_orden: orden.fecha_orden,
    solicitud: orden.solicitud,
    proveedor: orden.proveedor,
    conceptos: (orden.conceptos || []).map((concepto) => ({
      id: concepto.id,
      descripcion: concepto.descripcion,
      cantidad: Number(concepto.cantidad),
      cantidad_recibida: Number(recibidoPorConcepto.get(concepto.id) || 0),
      cantidad_pendiente: Math.max(
        0,
        round4(
          Math.min(Number(concepto.cantidad), recibidoPorConcepto.get(concepto.id) || 0) -
            (comprometidoPorConcepto.get(concepto.id) || 0)
        )
      ),
      precio_unitario: Number(concepto.precio_unitario),
      permite_decimales: concepto.unidadMedida?.permite_decimales !== false,
      distribuciones: distPorCot.get(concepto.concepto_cotizacion_id) || [],
      impuestosDetalle: (concepto.impuestosDetalle || []).map((impuesto) => ({
        id: impuesto.id,
        codigo_impuesto: impuesto.codigo_impuesto,
        tipo_impuesto: impuesto.tipo_impuesto,
        tipo_factor: impuesto.tipo_factor,
        tasa_cuota: impuesto.tasa_cuota === null ? 0 : Number(impuesto.tasa_cuota),
        base: Number(impuesto.base),
        importe: Number(impuesto.importe)
      }))
    }))
  }))
  // Solo órdenes con al menos un concepto pendiente de facturar
  return opciones.filter((opcion) =>
    opcion.conceptos.some((concepto) => Number(concepto.cantidad_pendiente) > 0)
  )
}

export async function createFactura(data, userId) {
  try {
    const facturaId = await sequelize.transaction(async (transaction) => {
      const orden = await cargarOrdenConSolicitud(data.orden_compra_id, transaction)
      await getUserEmpresa(orden.solicitud.empresa_id, userId)
      validarFacturaContraOrden(data, orden)
      await assertCondicionActivaSiExiste(data.condicion_pago_id)

      const lineas = await crearLineasCalculadas(orden, data.conceptos || [], transaction)
      const totales = calcularTotales(lineas)
      const [proveedorFiscal, empresaFiscal] = await Promise.all([
        Proveedor.findByPk(orden.proveedor_id, {
          attributes: ['id', 'regimen_fiscal_id'],
          transaction
        }),
        Empresa.findByPk(orden.solicitud.empresa_id, {
          attributes: ['id', 'regimen_fiscal_id'],
          transaction
        })
      ])
      // null explícito se respeta; undefined cae al régimen de proveedor/empresa.
      const regimenEmisorId =
        data.regimen_fiscal_emisor_id !== undefined
          ? data.regimen_fiscal_emisor_id
          : (proveedorFiscal?.regimen_fiscal_id ?? null)
      const regimenReceptorId =
        data.regimen_fiscal_receptor_id !== undefined
          ? data.regimen_fiscal_receptor_id
          : (empresaFiscal?.regimen_fiscal_id ?? null)
      await assertRegimenExiste(regimenEmisorId)
      await assertRegimenExiste(regimenReceptorId)

      const factura = await FacturaProveedor.create(
        {
          empresa_id: orden.solicitud.empresa_id,
          proveedor_id: orden.proveedor_id,
          regimen_fiscal_emisor_id: regimenEmisorId,
          regimen_fiscal_receptor_id: regimenReceptorId,
          orden_compra_id: orden.id,
          condicion_pago_id: data.condicion_pago_id ?? null,
          serie: data.serie,
          folio: data.folio,
          uuid_cfdi: data.uuid_cfdi || null,
          fecha_emision: data.fecha_emision,
          fecha_vencimiento: data.fecha_vencimiento,
          moneda: orden.moneda,
          decimales_moneda: orden.decimales_moneda ?? null,
          tipo_cambio_mxn: orden.tipo_cambio_mxn,
          subtotal: totales.subtotal,
          impuestos: totales.impuestos,
          retenciones: totales.retenciones,
          total: totales.total,
          estado: 'borrador',
          created_by: userId,
          emision_tipo: data.emision_tipo ?? 'normal',
          created_at: new Date(),
          updated_at: new Date()
        },
        { transaction }
      )

      await persistirLineas(factura.id, lineas, transaction)
      return factura.id
    })
    return getFactura(facturaId, userId)
  } catch (error) {
    throw toConflict(error, 'Ya existe factura con ese folio/UUID CFDI')
  }
}

export async function updateFactura(id, data, userId) {
  try {
    await sequelize.transaction(async (transaction) => {
      const inicial = await FacturaProveedor.findByPk(id, {
        attributes: ['id', 'orden_compra_id'],
        transaction
      })
      if (!inicial) throw new NotFoundError('Factura no encontrada', { id })
      if (!inicial.orden_compra_id) {
        throw new ValidationError('La factura no tiene orden de compra')
      }
      // Lock de la orden primero (mismo orden que approve/send): evita deadlock cruzado.
      const orden = await cargarOrdenConSolicitud(inicial.orden_compra_id, transaction)
      await getUserEmpresa(orden.solicitud.empresa_id, userId)

      const factura = await FacturaProveedor.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      if (!factura) throw new NotFoundError('Factura no encontrada', { id })
      if (Number(factura.orden_compra_id) !== Number(orden.id)) {
        throw new ValidationError('La factura no pertenece a la orden indicada')
      }
      await getUserEmpresa(factura.empresa_id, userId)

      if (!['borrador', 'rechazada'].includes(factura.estado)) {
        throw new ConflictError('Solo se pueden editar facturas en borrador o rechazada')
      }
      if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
        throw new ConflictError('Solo se pueden facturar ordenes generadas, enviadas o completadas')
      }
      if (orden.facturacion_cerrada_en) {
        throw new ConflictError('La facturacion de la orden ya fue cerrada')
      }

      if (data.condicion_pago_id !== undefined) {
        await assertCondicionActivaSiExiste(data.condicion_pago_id)
      }
      const regimenEmisorFinal =
        data.regimen_fiscal_emisor_id !== undefined
          ? data.regimen_fiscal_emisor_id
          : factura.regimen_fiscal_emisor_id
      const regimenReceptorFinal =
        data.regimen_fiscal_receptor_id !== undefined
          ? data.regimen_fiscal_receptor_id
          : factura.regimen_fiscal_receptor_id
      await assertRegimenExiste(regimenEmisorFinal)
      await assertRegimenExiste(regimenReceptorFinal)
      const fechaEmision = data.fecha_emision ?? factura.fecha_emision
      const fechaVencimiento = data.fecha_vencimiento ?? factura.fecha_vencimiento
      if (fechaVencimiento < fechaEmision) {
        throw new ValidationError('fecha_vencimiento debe ser >= fecha_emision')
      }

      let totales
      if (data.conceptos !== undefined) {
        const lineas = await crearLineasCalculadas(orden, data.conceptos, transaction)
        totales = calcularTotales(lineas)
        await borrarLineas(factura.id, transaction)
        await persistirLineas(factura.id, lineas, transaction)
      }

      const cambios = {
        // La orden manda: alinea empresa/proveedor guardados (filas demo/legacy).
        empresa_id: orden.solicitud.empresa_id,
        proveedor_id: orden.proveedor_id,
        ...(data.serie !== undefined ? { serie: data.serie } : {}),
        ...(data.folio !== undefined ? { folio: data.folio } : {}),
        ...(data.uuid_cfdi !== undefined ? { uuid_cfdi: data.uuid_cfdi || null } : {}),
        ...(data.fecha_emision !== undefined ? { fecha_emision: data.fecha_emision } : {}),
        ...(data.fecha_vencimiento !== undefined
          ? { fecha_vencimiento: data.fecha_vencimiento }
          : {}),
        ...(data.condicion_pago_id !== undefined
          ? { condicion_pago_id: data.condicion_pago_id }
          : {}),
        ...(data.regimen_fiscal_emisor_id !== undefined
          ? { regimen_fiscal_emisor_id: data.regimen_fiscal_emisor_id }
          : {}),
        ...(data.regimen_fiscal_receptor_id !== undefined
          ? { regimen_fiscal_receptor_id: data.regimen_fiscal_receptor_id }
          : {}),
        ...(data.emision_tipo !== undefined ? { emision_tipo: data.emision_tipo } : {}),
        ...(totales
          ? {
              subtotal: totales.subtotal,
              impuestos: totales.impuestos,
              retenciones: totales.retenciones,
              total: totales.total
            }
          : {}),
        updated_at: new Date()
      }
      if (factura.estado === 'rechazada') {
        cambios.estado = 'borrador'
        cambios.motivo_rechazo = null
        cambios.revisado_por = null
        cambios.fecha_revision = null
      }
      await factura.update(cambios, { transaction })
    })
    return getFactura(id, userId)
  } catch (error) {
    throw toConflict(error, 'Ya existe factura con ese folio/UUID CFDI')
  }
}

// Pool destino FIFO (misma semántica que presupuestos.filasPool): filas del periodo
// exacto en orden de id; si no hay ninguna, las anuales (mes=0). Nunca mezcla periodos.
const findPresupuestosDestino = async (solicitud, centroCostoId, transaction) => {
  const fecha = solicitud.fecha_requerida || solicitud.fecha_solicitud
  const anio = Number(String(fecha).slice(0, 4))
  const mes = Number(String(fecha).slice(5, 7))
  const base = {
    empresa_id: solicitud.empresa_id,
    centro_costo_id: centroCostoId,
    anio,
    activo: true
  }
  const exactas = await PresupuestoCentroCosto.findAll({
    where: { ...base, mes },
    order: [['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  if (mes === 0) return exactas
  const anuales = await PresupuestoCentroCosto.findAll({
    where: { ...base, mes: 0 },
    order: [['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  return [...exactas, ...anuales]
}

const aplicarCostoReal = async (factura, orden, userId, transaction) => {
  const conceptos = await ConceptoFactura.findAll({
    where: { factura_id: factura.id },
    transaction
  })
  const totales = new Map()

  for (const concepto of conceptos) {
    const conceptoOrden = await ConceptoOrdenCompra.findByPk(concepto.concepto_orden_id, {
      transaction
    })
    if (!conceptoOrden) {
      throw new ValidationError('Los conceptos de la factura deben pertenecer a la orden')
    }
    const conceptoCotizacion = await ConceptoCotizacion.findByPk(
      conceptoOrden.concepto_cotizacion_id,
      { transaction }
    )
    if (!conceptoCotizacion || !conceptoCotizacion.concepto_solicitud_id) {
      throw new ValidationError(
        'Los conceptos de la factura deben corresponder a conceptos validos de la cotizacion'
      )
    }
    const distribuciones = await DistribucionCentroCosto.findAll({
      where: { concepto_solicitud_id: conceptoCotizacion.concepto_solicitud_id },
      transaction
    })
    const baseMonto = round4(Number(concepto.importe))
    if (!distribuciones.length) {
      if (baseMonto > 0) {
        throw new ValidationError(
          'El concepto de la factura no tiene distribución por centro de costo'
        )
      }
      continue
    }
    for (const distribucion of distribuciones) {
      const monto = round2(
        baseMonto * Number(orden.tipo_cambio_mxn) * (Number(distribucion.porcentaje) / 100)
      )
      totales.set(
        distribucion.centro_costo_id,
        round2((totales.get(distribucion.centro_costo_id) || 0) + monto)
      )
    }
  }

  const fechaRef = orden.solicitud.fecha_requerida || orden.solicitud.fecha_solicitud
  const anio = Number(String(fechaRef).slice(0, 4))
  const mes = Number(String(fechaRef).slice(5, 7))
  let costoReal = 0
  for (const [centroCostoId, monto] of totales) {
    const redondeado = round2(monto)
    if (redondeado <= 0) continue
    await assertPresupuestoConfigurado(
      { empresaId: orden.solicitud.empresa_id, centroCostoId, anio, mes },
      transaction
    )
    const comentario = `Factura ${factura.serie}-${factura.folio} (${factura.id})`
    const aplicados = await registrarConversionRealPool(
      {
        ordenId: orden.id,
        centroCostoId,
        empresaId: orden.solicitud.empresa_id,
        anio,
        mes,
        monto: redondeado,
        usuario_id: userId,
        comentario
      },
      transaction
    )
    const convertido = aplicados
      ? round2(aplicados.reduce((acc, a) => acc + Number(a.monto), 0))
      : 0
    const restante = round2(redondeado - convertido)
    if (restante > 0) {
      // Sin vivo (aplicados null/vacío) ni destino en el pool: no aprobar en silencio
      // ni inflar costoReal; la aprobación debe tronar.
      const destinos = await findPresupuestosDestino(orden.solicitud, centroCostoId, transaction)
      if (!destinos.length) {
        throw new ValidationError(
          `El centro de costo #${centroCostoId} no tiene presupuesto del periodo para aplicar el monto real ${redondeado}`
        )
      }
      let restantePorAplicar = restante
      for (const destino of destinos) {
        if (restantePorAplicar <= 0) break
        // Capacidad comprometido_a_real de la fila: comprometido + disponible
        // (= asignado - reservado - real), porcionada FIFO entre las filas del pool.
        const capacidad = round2(
          Number(destino.monto_asignado) -
            Number(destino.monto_reservado) -
            Number(destino.monto_real)
        )
        if (capacidad <= 0) continue
        const porcion = round2(Math.min(capacidad, restantePorAplicar))
        if (porcion <= 0) continue
        await registrarMovimiento(
          {
            presupuesto_id: destino.id,
            tipo: 'comprometido_a_real',
            orden_compra_id: orden.id,
            entidad: 'orden',
            entidad_id: orden.id,
            monto: porcion,
            usuario_id: userId,
            comentario
          },
          transaction
        )
        restantePorAplicar = round2(restantePorAplicar - porcion)
      }
      if (restantePorAplicar > 0) {
        throw new ValidationError(
          `El centro de costo #${centroCostoId} se pasa de su presupuesto: faltan ${restantePorAplicar} del monto real ${redondeado}`
        )
      }
    }
    costoReal = round2(costoReal + redondeado)
  }
  return costoReal
}

const validarCantidadesAprobacion = async (factura, orden, transaction) => {
  const conceptosFactura = await ConceptoFactura.findAll({
    where: { factura_id: factura.id },
    transaction
  })
  if (conceptosFactura.length === 0) {
    throw new ValidationError('La factura debe tener al menos un concepto')
  }

  const ids = conceptosFactura.map((concepto) => concepto.concepto_orden_id)
  const conceptosOrden = await ConceptoOrdenCompra.findAll({
    where: { id: ids, orden_compra_id: orden.id },
    attributes: ['id', 'cantidad'],
    transaction
  })
  if (conceptosOrden.length !== new Set(ids).size) {
    throw new ValidationError('Los conceptos deben pertenecer a la orden')
  }
  const ordenadoPorConcepto = new Map(
    conceptosOrden.map((concepto) => [Number(concepto.id), Number(concepto.cantidad)])
  )

  const [recibidos] = await sequelize.query(
    `SELECT cr.concepto_orden_id, COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE r.orden_compra_id = :ordenId
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
     GROUP BY cr.concepto_orden_id`,
    { replacements: { ordenId: orden.id }, transaction }
  )
  const recibidoPorConcepto = new Map(
    recibidos.map((row) => [Number(row.concepto_orden_id), Number(row.recibido)])
  )

  const [aprobados] = await sequelize.query(
    `SELECT cf.concepto_orden_id, COALESCE(SUM(cf.cantidad), 0) AS cantidad
     FROM conceptos_factura cf
     JOIN facturas_proveedor f ON f.id = cf.factura_id
     WHERE f.orden_compra_id = :ordenId
       AND f.estado = 'aprobada'
     GROUP BY cf.concepto_orden_id`,
    { replacements: { ordenId: orden.id }, transaction }
  )
  const aprobadoPorConcepto = new Map(
    aprobados.map((row) => [Number(row.concepto_orden_id), Number(row.cantidad)])
  )

  for (const concepto of conceptosFactura) {
    const conceptoOrdenId = Number(concepto.concepto_orden_id)
    const cantidad = Number(concepto.cantidad)
    const ordenado = ordenadoPorConcepto.get(conceptoOrdenId) || 0
    const recibido = recibidoPorConcepto.get(conceptoOrdenId) || 0
    const aprobado = aprobadoPorConcepto.get(conceptoOrdenId) || 0
    if (cantidad > ordenado) {
      throw new ValidationError('La cantidad facturada excede la cantidad ordenada')
    }
    if (round4(aprobado + cantidad) > round4(recibido)) {
      throw new ValidationError('La cantidad facturada acumulada excede la cantidad recibida')
    }
  }
}

const assertPuedeDecidir = (factura, userId, puedeAprobarPermiso, accion) => {
  const esCreador = factura.created_by != null && Number(factura.created_by) === Number(userId)
  if (!esCreador && !puedeAprobarPermiso) {
    throw new ForbiddenError(
      `Solo el creador de la factura o un usuario con permiso de aprobación puede ${accion}la`
    )
  }
}

export async function approveFactura(id, userId, puedeAprobarPermiso = false) {
  const costoReal = await sequelize.transaction(
    { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED },
    async (transaction) => {
      const inicial = await FacturaProveedor.findByPk(id, {
        attributes: ['id', 'orden_compra_id'],
        transaction
      })
      if (!inicial) throw new NotFoundError('Factura no encontrada', { id })
      if (!inicial.orden_compra_id) {
        throw new ValidationError('La factura no tiene orden de compra')
      }

      const orden = await cargarOrdenConSolicitud(inicial.orden_compra_id, transaction, true)
      await getUserEmpresa(orden.solicitud.empresa_id, userId)

      const factura = await FacturaProveedor.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      if (!factura) throw new NotFoundError('Factura no encontrada', { id })
      if (Number(factura.orden_compra_id) !== Number(orden.id)) {
        throw new ValidationError('La factura no pertenece a la orden indicada')
      }
      if (factura.estado !== 'pendiente_revision') {
        throw new ConflictError('Solo se pueden aprobar facturas pendientes de revision')
      }
      assertPuedeDecidir(factura, userId, puedeAprobarPermiso, 'aprobar')
      if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
        throw new ConflictError(
          'Solo se pueden aprobar facturas de ordenes generadas, enviadas o completadas'
        )
      }
      if (orden.facturacion_cerrada_en) {
        throw new ConflictError('La facturacion de la orden ya fue cerrada')
      }

      await validarCantidadesAprobacion(factura, orden, transaction)
      const costo = await aplicarCostoReal(factura, orden, userId, transaction)

      await factura.update(
        {
          estado: 'aprobada',
          revisado_por: userId,
          fecha_revision: new Date(),
          updated_at: new Date()
        },
        { transaction }
      )
      await escribirHistorialFactura(
        factura.id,
        'pendiente_revision',
        'aprobada',
        userId,
        'Factura aprobada',
        transaction
      )
      return costo
    }
  )
  return { ...(await getFactura(id, userId)), costo_real: costoReal }
}

export async function rejectFactura(id, userId, motivo, puedeAprobarPermiso = false) {
  await sequelize.transaction(async (transaction) => {
    const inicial = await FacturaProveedor.findByPk(id, {
      attributes: ['id', 'orden_compra_id'],
      transaction
    })
    if (!inicial) throw new NotFoundError('Factura no encontrada', { id })
    // Lock de la orden primero (mismo orden que approve/send) cuando la factura tiene orden.
    if (inicial.orden_compra_id) {
      const orden = await cargarOrdenConSolicitud(inicial.orden_compra_id, transaction, true)
      await getUserEmpresa(orden.solicitud.empresa_id, userId)
    }
    const factura = await FacturaProveedor.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!factura) throw new NotFoundError('Factura no encontrada', { id })
    await getUserEmpresa(factura.empresa_id, userId)
    if (factura.estado !== 'pendiente_revision') {
      throw new ConflictError('Solo se pueden rechazar facturas pendientes de revision')
    }
    assertPuedeDecidir(factura, userId, puedeAprobarPermiso, 'rechazar')
    await factura.update(
      {
        estado: 'rechazada',
        motivo_rechazo: motivo,
        revisado_por: userId,
        fecha_revision: new Date(),
        updated_at: new Date()
      },
      { transaction }
    )
    await escribirHistorialFactura(
      factura.id,
      'pendiente_revision',
      'rechazada',
      userId,
      motivo,
      transaction
    )
  })
  return getFactura(id, userId)
}

export async function cancelFactura(id, userId, motivo) {
  await sequelize.transaction(async (transaction) => {
    const inicial = await FacturaProveedor.findByPk(id, {
      attributes: ['id', 'orden_compra_id'],
      transaction
    })
    if (!inicial) throw new NotFoundError('Factura no encontrada', { id })
    // Lock de la orden primero (mismo orden que approve/send) cuando la factura tiene orden.
    if (inicial.orden_compra_id) {
      const orden = await cargarOrdenConSolicitud(inicial.orden_compra_id, transaction, true)
      await getUserEmpresa(orden.solicitud.empresa_id, userId)
    }
    const factura = await FacturaProveedor.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!factura) throw new NotFoundError('Factura no encontrada', { id })
    await getUserEmpresa(factura.empresa_id, userId)
    if (!['borrador', 'pendiente_revision', 'rechazada'].includes(factura.estado)) {
      throw new ConflictError('No se puede cancelar una factura en este estado')
    }
    const anterior = factura.estado
    await factura.update(
      {
        estado: 'cancelada',
        motivo_cancelacion: motivo,
        updated_at: new Date()
      },
      { transaction }
    )
    await escribirHistorialFactura(factura.id, anterior, 'cancelada', userId, motivo, transaction)
  })
  return getFactura(id, userId)
}

export async function cerrarFacturacionOrden(ordenId, userId) {
  return sequelize.transaction(async (transaction) => {
    const orden = await OrdenCompra.findByPk(ordenId, {
      include: [
        {
          model: SolicitudCompra,
          as: 'solicitud',
          attributes: ['id', 'empresa_id']
        }
      ],
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id: ordenId })
    await getUserEmpresa(orden.solicitud.empresa_id, userId)

    if (orden.estado !== 'completada') {
      throw new ConflictError('Solo se puede cerrar facturacion de ordenes completadas')
    }
    if (orden.facturacion_cerrada_en) {
      throw new ConflictError('La facturacion de la orden ya fue cerrada')
    }

    const abiertas = await FacturaProveedor.count({
      where: {
        orden_compra_id: orden.id,
        estado: { [Op.in]: ['borrador', 'pendiente_revision', 'rechazada'] }
      },
      transaction
    })
    if (abiertas > 0) {
      throw new ConflictError('No se puede cerrar facturacion con facturas abiertas')
    }

    const [residuales] = await sequelize.query(
      `SELECT presupuesto_id,
         SUM(CASE tipo
               WHEN 'comprometido' THEN monto
               WHEN 'comprometido_a_real' THEN -monto
               WHEN 'liberacion_compromiso' THEN -monto
               ELSE 0
             END) AS vivo
       FROM movimientos_presupuesto
       WHERE entidad = 'orden' AND entidad_id = :ordenId
       GROUP BY presupuesto_id
       HAVING vivo > 0`,
      { replacements: { ordenId: orden.id }, transaction }
    )
    for (const fila of residuales) {
      const monto = round2(fila.vivo)
      if (monto <= 0) continue
      await registrarMovimiento(
        {
          presupuesto_id: fila.presupuesto_id,
          tipo: 'liberacion_compromiso',
          entidad: 'orden',
          entidad_id: orden.id,
          orden_compra_id: orden.id,
          monto,
          usuario_id: userId,
          comentario: `Cierre facturacion OC ${orden.folio}`
        },
        transaction
      )
    }

    await orden.update(
      {
        facturacion_cerrada_en: new Date(),
        facturacion_cerrada_por: userId,
        updated_at: new Date()
      },
      { transaction }
    )
    return orden.toJSON()
  })
}

export async function sendFactura(id, userId) {
  await sequelize.transaction(
    { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED },
    async (transaction) => {
      const inicial = await FacturaProveedor.findByPk(id, {
        attributes: ['id', 'orden_compra_id'],
        transaction
      })
      if (!inicial) throw new NotFoundError('Factura no encontrada', { id })
      if (!inicial.orden_compra_id) throw new ValidationError('La factura no tiene orden de compra')
      // Lock de la orden primero (mismo orden que approveFactura): serializa envíos concurrentes
      const orden = await cargarOrdenConSolicitud(inicial.orden_compra_id, transaction, true)
      await getUserEmpresa(orden.solicitud.empresa_id, userId)
      const factura = await FacturaProveedor.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      if (!factura) throw new NotFoundError('Factura no encontrada', { id })
      if (Number(factura.orden_compra_id) !== Number(orden.id)) {
        throw new ValidationError('La factura no pertenece a la orden indicada')
      }
      if (factura.estado !== 'borrador') {
        throw new ConflictError('Solo se pueden enviar facturas en borrador')
      }
      if (Number(factura.total) <= 0) {
        throw new ValidationError('La factura debe tener total > 0')
      }

      const conceptos = await ConceptoFactura.findAll({
        where: { factura_id: factura.id },
        transaction
      })
      if (conceptos.length === 0) {
        throw new ValidationError('La factura debe tener al menos un concepto')
      }

      if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
        throw new ConflictError(
          'Solo se pueden enviar facturas de ordenes generadas, enviadas o completadas'
        )
      }
      if (orden.facturacion_cerrada_en) {
        throw new ConflictError('La facturacion de la orden ya fue cerrada')
      }

      const [recibidos] = await sequelize.query(
        `SELECT cr.concepto_orden_id, COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
       FROM conceptos_recepcion cr
       JOIN recepciones r ON r.id = cr.recepcion_id
       WHERE r.orden_compra_id = :ordenId
         AND r.estado <> 'rechazada'
         AND r.deleted_at IS NULL
       GROUP BY cr.concepto_orden_id`,
        { replacements: { ordenId: orden.id }, transaction }
      )
      const recibidoPorConcepto = new Map(
        recibidos.map((row) => [Number(row.concepto_orden_id), Number(row.recibido)])
      )
      const [comprometidos] = await sequelize.query(
        `SELECT cf.concepto_orden_id, COALESCE(SUM(cf.cantidad), 0) AS cantidad
       FROM conceptos_factura cf
       JOIN facturas_proveedor f ON f.id = cf.factura_id
       WHERE f.orden_compra_id = :ordenId
         AND f.estado IN ('aprobada', 'pendiente_revision')
         AND f.id <> :facturaId
       GROUP BY cf.concepto_orden_id`,
        { replacements: { ordenId: orden.id, facturaId: factura.id }, transaction }
      )
      const comprometidoPorConcepto = new Map(
        comprometidos.map((row) => [Number(row.concepto_orden_id), Number(row.cantidad)])
      )
      const conceptosOrden = await ConceptoOrdenCompra.findAll({
        where: { orden_compra_id: orden.id },
        attributes: ['id', 'cantidad', 'descripcion'],
        transaction
      })
      const ordenadoPorConcepto = new Map(
        conceptosOrden.map((concepto) => [concepto.id, Number(concepto.cantidad)])
      )
      const descripcionPorConcepto = new Map(
        conceptosOrden.map((concepto) => [concepto.id, concepto.descripcion])
      )
      for (const concepto of conceptos) {
        const cantidad = Number(concepto.cantidad)
        const recibido = recibidoPorConcepto.get(concepto.concepto_orden_id) || 0
        const ordenado = ordenadoPorConcepto.get(concepto.concepto_orden_id) || 0
        const descripcion = descripcionPorConcepto.get(concepto.concepto_orden_id) || 'concepto'
        if (cantidad > recibido) {
          throw new ValidationError(
            `La cantidad facturada (${cantidad}) excede la cantidad recibida (${recibido}) en "${descripcion}". Se recibió menos de lo ordenado (${ordenado}); ajusta la cantidad en Editar antes de enviar.`
          )
        }
        if (cantidad > ordenado) {
          throw new ValidationError(
            `La cantidad facturada (${cantidad}) excede la cantidad ordenada (${ordenado}) en "${descripcion}".`
          )
        }
        const comprometido = comprometidoPorConcepto.get(concepto.concepto_orden_id) || 0
        if (round4(comprometido + cantidad) > round4(recibido)) {
          throw new ValidationError(
            `La cantidad facturada acumulada (${round4(comprometido + cantidad)}) excede la cantidad recibida (${recibido}) en "${descripcion}". Se recibió menos de lo ordenado (${ordenado}); ajusta la cantidad en Editar antes de enviar.`
          )
        }
      }

      await factura.update(
        { estado: 'pendiente_revision', updated_at: new Date() },
        { transaction }
      )
      await escribirHistorialFactura(
        factura.id,
        'borrador',
        'pendiente_revision',
        userId,
        'Factura enviada a revision',
        transaction
      )
    }
  )
  return getFactura(id, userId)
}
