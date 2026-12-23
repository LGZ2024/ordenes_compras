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
import {
  assertPresupuestoConfigurado,
  registrarMovimiento,
  registrarMovimientoPool
} from './presupuestos.service.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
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
import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { mulDivRound, mulRound, round4Exact } from '../../../shared/utils/decimalExacto.js'

// Redondeo exacto BigInt (paridad ROUND half-up de MySQL); los productos usan mulRound/mulDivRound
const round4 = round4Exact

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
      { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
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
  // Solo borrador cuenta como registrada; rechazada sola cae a 'pendiente'
  if (facturas.some((f) => f.estado === 'borrador')) return 'registrada'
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
  // Reparto por centro de costo (vía concepto de cotización �  concepto de solicitud)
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
  monedaReferencia = cotizacion.moneda,
  impuestosPropiosPorCc = null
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
    let unidadItem = cc.unidad_medida_id
      ? await UnidadMedida.findByPk(cc.unidad_medida_id, { transaction })
      : null
    if (!unidadItem) {
      // Fallback: sin unidad en el concepto, manda la unidad del producto/servicio
      const ref =
        cc.tipo_concepto === 'producto' && cc.producto_id
          ? await Producto.findByPk(cc.producto_id, {
              include: [
                {
                  model: UnidadMedida,
                  as: 'unidadMedida',
                  attributes: ['id', 'codigo', 'nombre', 'permite_decimales']
                }
              ],
              transaction
            })
          : cc.tipo_concepto === 'servicio' && cc.servicio_id
            ? await Servicio.findByPk(cc.servicio_id, {
                include: [
                  {
                    model: UnidadMedida,
                    as: 'unidadMedida',
                    attributes: ['id', 'codigo', 'nombre', 'permite_decimales']
                  }
                ],
                transaction
              })
            : null
      unidadItem = ref?.unidadMedida ?? null
    }
    assertCantidadPorUnidad({ nombre: cc.descripcion, unidadMedida: unidadItem }, item.cantidad)

    // Redondeo half-up a4 dec exacto (paridad ROUND de MySQL): el producto se
    // computa en enteros (cant2dec � precio4dec = unidades de1e-6) y se redondea
    // con +50/100 �  enteros de1e-4. Evita el caso half-case0.25�1.0002=0.25005
    // donde ROUND(MySQL)=0.2501 pero toFixed(JS)=0.2500 �  CHECK violation � 500.
    const cantInt = BigInt(Math.round(Number(item.cantidad) * 100))
    const precioInt = BigInt(Math.round(Number(cc.precio_unitario) * 10000))
    const base4 = (cantInt * precioInt + 50n) / 100n
    const base = Number(base4) / 10000
    // Impuestos capturados en la orden (payload) tienen prioridad; en edición sin
    // payload se conservan/prorratean los propios de la orden; sin ninguno, los de la cotización.
    const propiosImpuestos = !Array.isArray(item.impuestos)
      ? (impuestosPropiosPorCc?.get(cc.id) ?? null)
      : null
    const payloadImpuestos = Array.isArray(item.impuestos) ? item.impuestos : propiosImpuestos
    const ccImpuestos = payloadImpuestos
      ? payloadImpuestos.map((imp) => ({
          ...imp,
          id: imp.id ?? imp.concepto_cotizacion_impuesto_id ?? null
        }))
      : await ConceptoCotizacionImpuesto.findAll({
          where: { concepto_cotizacion_id: cc.id },
          transaction
        })

    let impuestosSum = 0
    let retencionesSum = 0
    const detalle = []
    for (const imp of ccImpuestos) {
      const baseCalculada = payloadImpuestos
        ? base
        : mulDivRound(Number(imp.base), Number(item.cantidad), Number(cc.cantidad))
      let importe = 0
      if (imp.tipo_factor === 'tasa') {
        importe = mulDivRound(baseCalculada, Number(imp.tasa_cuota), 100)
      } else if (imp.tipo_factor === 'cuota') {
        importe = mulRound(Number(item.cantidad), Number(imp.tasa_cuota))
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

// Validación upfront de duplicados (antes de tocar DB): mismo concepto dos veces
// o misma combinación de impuesto (código, tipo, factor) dentro de un concepto �  400
const assertSinDuplicadosConceptos = (items, campoId) => {
  const lista = items || []
  const ids = lista.map((item) => Number(item[campoId]))
  if (new Set(ids).size !== ids.length) {
    throw new ValidationError('No se puede repetir el mismo concepto en la orden')
  }
  for (const item of lista) {
    if (!Array.isArray(item.impuestos)) continue
    const claves = new Set()
    for (const imp of item.impuestos) {
      const clave = `${imp.codigo_impuesto}|${imp.tipo_impuesto}|${imp.tipo_factor}`
      if (claves.has(clave)) {
        throw new ValidationError(
          'No se pueden repetir impuestos con el mismo código, tipo y factor en un concepto'
        )
      }
      claves.add(clave)
    }
  }
}

// Quien crea la orden queda como aprobador nivel 1: sin permiso de aprobar la orden nacería muerta
const assertCreadorPuedeAprobar = async (userId, transaction) => {
  const creador = await Usuario.findByPk(userId, { attributes: ['id', 'rol_id'], transaction })
  const permiso =
    creador?.rol_id != null
      ? await Permiso.findOne({
          where: { nombre: 'ordenes:aprobar' },
          include: [
            {
              model: Rol,
              as: 'roles',
              where: { id: creador.rol_id },
              through: { attributes: [] },
              required: true
            }
          ],
          transaction
        })
      : null
  if (!permiso) {
    throw new ValidationError(
      'El creador de la orden será el aprobador de nivel 1 y debe tener el permiso ordenes:aprobar'
    )
  }
}

// Mapea UNIQUE de la orden por constraint (folio se reintenta antes; aquí ya es terminal)
const mapearUniqueOrden = (error) => {
  if (error?.name !== 'SequelizeUniqueConstraintError') return error
  const texto = `${Object.keys(error.fields || {}).join(' ')} ${error.parent?.sqlMessage || ''}`
  if (/cotizacion_orden_activa|uq_orden_cotizacion_activa/.test(texto)) {
    return new ConflictError('La cotización ya tiene una orden de compra activa')
  }
  if (/concepto_orden|impuesto_orden|cotizacion_impuesto_id/.test(texto)) {
    return new ValidationError('Hay impuestos duplicados en un concepto de la orden')
  }
  if (/folio/.test(texto)) {
    return new ConflictError('No se pudo generar el folio, intente de nuevo')
  }
  return new ConflictError('Conflicto de unicidad al crear la orden, intente de nuevo')
}

export async function createOrden(data, userId) {
  assertSinDuplicadosConceptos(data.conceptos, 'concepto_cotizacion_id')
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      return await sequelize.transaction(async (transaction) => {
        // Orden de locks global solicitud� quote� (lecturas): evita deadlock con
        // decidirAprobacion/seleccionar (review: lock-order inversion � 1213 � 500)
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
        await assertCreadorPuedeAprobar(userId, transaction)
        const proveedorOrden = await Proveedor.findByPk(cotizacion.proveedor_id, { transaction })
        if (!proveedorOrden?.activo) {
          throw new ValidationError('El proveedor está inactivo')
        }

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
        // Activa siempre, venga del payload o del fallback legacy de la cotización
        const condicionPagoFinal = await CondicionPago.findByPk(condicionFinalId, { transaction })
        if (!condicionPagoFinal?.activo) {
          throw new ValidationError('La condición de pago no existe o está inactiva')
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
        const metodoFinal = data.metodo_pago_id ?? null
        if (metodoFinal == null) {
          throw new ValidationError('metodo_pago_id es requerido para generar la orden')
        }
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
      // Reintentar en transacción nueva solo si el conflicto fue el folio: con
      // REPEATABLE-READ la consulta MAX+1 conserva snapshot viejo; repetir dentro
      // de la misma tx reutiliza el folio. Otros UNIQUE se mapean por constraint.
      const textoUnique = `${Object.keys(error.fields || {}).join(' ')} ${error.parent?.sqlMessage || ''}`
      const esFolio =
        /folio/.test(textoUnique) &&
        !/cotizacion_orden_activa|concepto_orden|impuesto_orden/.test(textoUnique)
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt < 7 && esFolio) {
        continue
      }
      throw mapearUniqueOrden(error)
    }
  }
  throw new ConflictError('No se pudo generar el folio, intente de nuevo')
}

export async function createOrdenDesdeSolicitudDirecta(data, userId) {
  // Para compensación si createOrden falla (ver catch abajo): ¿la interna nació en esta llamada?
  let internaCreada = false
  let solicitudEstadoPreInterna = null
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
    const proveedorDirecta = await Proveedor.findByPk(solicitud.proveedor_id, { transaction })
    if (!proveedorDirecta?.activo) {
      throw new ValidationError('El proveedor está inactivo')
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
    // Interna stale de un intento interrumpido (proveedor distinto al actual o
    // estado no seleccionado): se purga y se recrea con los datos vigentes
    if (
      cotizacion &&
      (cotizacion.estado !== 'seleccionada' || cotizacion.proveedor_id !== solicitud.proveedor_id)
    ) {
      const ccIdsHuerf = (
        await ConceptoCotizacion.findAll({
          where: { cotizacion_id: cotizacion.id },
          attributes: ['id'],
          transaction
        })
      ).map((c) => c.id)
      if (ccIdsHuerf.length) {
        await ConceptoCotizacionImpuesto.destroy({
          where: { concepto_cotizacion_id: ccIdsHuerf },
          transaction
        })
      }
      await ConceptoCotizacion.destroy({
        where: { cotizacion_id: cotizacion.id },
        force: true,
        transaction
      })
      await cotizacion.destroy({ force: true, transaction })
      cotizacion = null
    }
    if (!cotizacion) {
      internaCreada = true
      const subtotal = round4(
        conceptos.reduce(
          (acc, c) => acc + mulRound(Number(c.cantidad), Number(c.precio_estimado)),
          0
        )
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
          total: mulRound(Number(c.cantidad), Number(c.precio_estimado))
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
      // Impuestos por concepto: si el payload trae la llave 'impuestos' manda el payload
      // (aunque venga vacía); solo los conceptos sin llave caen a los de la solicitud (legacy)
      const payloadPorConcepto = new Map(
        (data.conceptos || [])
          .filter((c) => c.impuestos !== undefined)
          .map((c) => [Number(c.concepto_solicitud_id), c.impuestos || []])
      )
      // Pertenencia dentro de la tx, ANTES de construir impuestos (evita cc undefined �  TypeError)
      const idsSolicitud = new Set(conceptos.map((c) => Number(c.id)))
      for (const sid of payloadPorConcepto.keys()) {
        if (!idsSolicitud.has(sid)) {
          throw new ValidationError('Un concepto indicado no pertenece a la solicitud')
        }
      }
      const necesitaFallbackDb = conceptos.some((c) => !payloadPorConcepto.has(Number(c.id)))
      const dbImpsPorSolicitud = new Map()
      if (necesitaFallbackDb) {
        const dbImps = await ConceptoSolicitudImpuesto.findAll({
          where: { concepto_solicitud_id: conceptos.map((c) => c.id) },
          transaction
        })
        for (const imp of dbImps) {
          const clave = Number(imp.concepto_solicitud_id)
          const lista = dbImpsPorSolicitud.get(clave) || []
          lista.push({
            concepto_solicitud_id: imp.concepto_solicitud_id,
            codigo_impuesto: imp.codigo_impuesto,
            tipo_impuesto: imp.tipo_impuesto,
            tipo_factor: imp.tipo_factor,
            tasa_cuota: imp.tasa_cuota
          })
          dbImpsPorSolicitud.set(clave, lista)
        }
      }
      const impuestosFuente = conceptos.flatMap((c) => {
        if (payloadPorConcepto.has(Number(c.id))) {
          return (payloadPorConcepto.get(Number(c.id)) || []).map((imp) => ({
            ...imp,
            concepto_solicitud_id: c.id
          }))
        }
        return dbImpsPorSolicitud.get(Number(c.id)) || []
      })
      if (impuestosFuente.length) {
        const cotPorSolicitud = new Map(
          conceptosCotizacionCreados.map((cc) => [cc.concepto_solicitud_id, cc])
        )
        const creadosImp = await ConceptoCotizacionImpuesto.bulkCreate(
          impuestosFuente.map((imp) => {
            const cc = cotPorSolicitud.get(imp.concepto_solicitud_id)
            if (!cc) {
              throw new ValidationError('Un concepto indicado no pertenece a la solicitud')
            }
            const base = mulRound(Number(cc.cantidad), Number(cc.precio_unitario))
            let importe = 0
            if (imp.tipo_factor === 'tasa') {
              importe = mulDivRound(base, Number(imp.tasa_cuota || 0), 100)
            } else if (imp.tipo_factor === 'cuota') {
              importe = mulRound(Number(cc.cantidad), Number(imp.tasa_cuota || 0))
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
      solicitudEstadoPreInterna = anterior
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
  let ordenCreada
  try {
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
    ordenCreada = await createOrden(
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
  } catch (error) {
    // Atomicidad por compensación: createOrden maneja su propia tx (con reintentos de
    // folio), así que acoplar una tx externa a ambas operaciones sería demasiado invasivo.
    // Si la interna nació en esta llamada y la orden falló, se borra la interna y se
    // restaura el estado previo de la solicitud para no dejarla bloqueada.
    if (internaCreada) {
      try {
        await sequelize.transaction(async (transaction) => {
          const ccIds = conceptosCotizacion.map((c) => c.id)
          if (ccIds.length) {
            await ConceptoCotizacionImpuesto.destroy({
              where: { concepto_cotizacion_id: ccIds },
              transaction
            })
            await ConceptoCotizacion.destroy({ where: { id: ccIds }, force: true, transaction })
          }
          await cotizacionInterna.destroy({ force: true, transaction })
          if (solicitudEstadoPreInterna) {
            const sol = await SolicitudCompra.findByPk(cotizacionInterna.solicitud_id, {
              transaction,
              lock: transaction.LOCK.UPDATE
            })
            if (sol && sol.estado === 'proveedor_seleccionado') {
              sol.estado = solicitudEstadoPreInterna
              sol.updated_at = new Date()
              await sol.save({ transaction })
              await writeHistorialOrden(
                'solicitud',
                sol.id,
                'proveedor_seleccionado',
                solicitudEstadoPreInterna,
                userId,
                'Reversión por falla al crear la orden directa',
                transaction
              )
            }
          }
        })
      } catch (cleanupError) {
        logger.error('No se pudo compensar la cotización interna tras fallar la orden directa', {
          cotizacionId: cotizacionInterna.id,
          error: cleanupError.message
        })
      }
    }
    throw error
  }
  return ordenCreada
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

  // distinct: el join hasMany (conceptos) inflaría el count de paginación
  const { rows, count } = await OrdenCompra.findAndCountAll({
    where,
    order,
    limit,
    offset,
    distinct: true,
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
      assertSinDuplicadosConceptos(data.conceptos, 'concepto_cotizacion_id')
      // Impuestos propios actuales de la orden: si el payload no trae 'impuestos' para un
      // concepto se conservan/prorratean estos, no los defaults de la cotización
      const conceptosPrevios = await ConceptoOrdenCompra.findAll({
        where: { orden_compra_id: orden.id },
        attributes: ['id', 'concepto_cotizacion_id'],
        include: [{ model: ConceptoOrdenImpuesto, as: 'impuestosDetalle' }],
        transaction
      })
      const impuestosPropiosPorCc = new Map(
        conceptosPrevios.map((c) => [
          c.concepto_cotizacion_id,
          (c.impuestosDetalle || []).map((imp) => ({
            codigo_impuesto: imp.codigo_impuesto,
            tipo_impuesto: imp.tipo_impuesto,
            tipo_factor: imp.tipo_factor,
            tasa_cuota: imp.tasa_cuota != null ? Number(imp.tasa_cuota) : null,
            concepto_cotizacion_impuesto_id: imp.concepto_cotizacion_impuesto_id ?? null
          }))
        ])
      )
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
        orden.moneda,
        impuestosPropiosPorCc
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
    const baseMonto =
      mulRound(Number(conceptoOrden.cantidad), Number(conceptoOrden.precio_unitario)) +
      Number(conceptoOrden.impuestos)
    if (!dists.length) {
      // Sin distribución no hay a dónde comprometer: fallar explícito, nunca skip silencioso
      if (baseMonto > 0) {
        throw new ValidationError(
          'El concepto de la orden no tiene distribución por centro de costo para comprometer el presupuesto'
        )
      }
      continue
    }
    for (const dist of dists) {
      const monto = baseMonto * Number(orden.tipo_cambio_mxn) * (Number(dist.porcentaje) / 100)
      totales.set(dist.centro_costo_id, (totales.get(dist.centro_costo_id) || 0) + monto)
    }
  }
  const fechaRef = orden.solicitud.fecha_requerida || orden.solicitud.fecha_solicitud
  const anio = Number(String(fechaRef).slice(0, 4))
  const mes = Number(String(fechaRef).slice(5, 7))
  for (const [centroCostoId, monto] of totales) {
    const redondeado = round4Exact(monto, 2)
    if (redondeado > 0) {
      await assertPresupuestoConfigurado(
        { empresaId: orden.solicitud.empresa_id, centroCostoId, anio, mes },
        transaction
      )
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
      // assertPresupuestoConfigurado (arriba) ya tronó si el centro no tiene
      // presupuesto; si hay filas pero no alcanzan, el pool lanza por exceder.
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

    // Cada nivel inferior debe EXISTIR y estar aprobado (un nivel faltante no cuenta como aprobado)
    const anteriores = await OrdenAprobacion.findAll({
      where: { orden_compra_id: orden.id, nivel: { [Op.lt]: nivel } },
      attributes: ['nivel', 'estado'],
      transaction
    })
    const estadoPorNivel = new Map(anteriores.map((a) => [Number(a.nivel), a.estado]))
    for (let n = 1; n < nivel; n += 1) {
      if (estadoPorNivel.get(n) !== 'aprobada') {
        throw new ConflictError('Primero deben aprobarse los niveles anteriores de la orden')
      }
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
      // �altima aprobación -> generar + compromiso presupuestal (mismo tx)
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
            ? `${empresaRegimen.codigo} � ${empresaRegimen.nombre}`
            : null
        }
      : null,
    proveedor: orden.proveedor.razon_social,
    proveedorDetalle: orden.proveedor,
    // Solo lo que porta la orden: sin fallback a solicitud/cotización (el gate de envío bloquea si falta)
    condicion: condicion?.nombre || null,
    metodoPago: orden.metodoPago?.nombre || null,
    temporada: orden.solicitud?.temporada?.temporada || null,
    cotizacionNumero: orden.cotizacion?.numero_cotizacion || null,
    cotizacionVigencia: orden.cotizacion?.fecha_vigencia || null,
    tipoCambio: orden.tipo_cambio_mxn,
    elaboradoPor: elaborador?.nombre_completo || null,
    aprobadoPor: aprobacionAprobada?.aprobador?.nombre_completo || null,
    moneda: orden.moneda,
    decimalesMoneda: orden.decimales_moneda ?? null,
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
  // Gate para TODAS las órdenes (directas y desde cotización)
  if (!orden.metodo_pago_id || !orden.condicion_pago_id || !orden.moneda) {
    throw new ValidationError(
      'La orden requiere método de pago, condición de pago y moneda antes de enviarse al proveedor'
    )
  }
  if (!orden.proveedor?.correo) {
    throw new ValidationError('El proveedor no tiene correo registrado')
  }

  const data = await construirDatosOrden(orden)
  const pdf = await generarOrdenPdf(data)

  // Reclamo idempotente con dos marcas persistidas: correo_reclamo_at es el
  // claim previo al SMTP (expira a los 300s si el proceso muere a media ventana)
  // y correo_enviado_at solo se confirma tras el envío exitoso. El estado
  // 'enviada' por sí solo ya no implica correo enviado (también lo marca /enviar).
  const reclamo = await sequelize.transaction(async (transaction) => {
    const ordenBloqueada = await OrdenCompra.findByPk(orden.id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!ordenBloqueada) throw new NotFoundError('Orden no encontrada', { id: orden.id })
    if (ordenBloqueada.correo_enviado_at) {
      return { reclamo: 'yaEnviada', anterior: ordenBloqueada.estado }
    }
    if (ordenBloqueada.correo_reclamo_at) {
      const edadReclamoMs = Date.now() - new Date(ordenBloqueada.correo_reclamo_at).getTime()
      if (edadReclamoMs < 300000) {
        throw new ConflictError(
          'El correo se está enviando, espera un momento e inténtalo de nuevo'
        )
      }
    }
    if (!['generada', 'enviada'].includes(ordenBloqueada.estado)) {
      throw new ConflictError('Solo se puede enviar la orden en estado generada o enviada')
    }
    const anterior = ordenBloqueada.estado
    ordenBloqueada.estado = 'enviada'
    ordenBloqueada.correo_reclamo_at = new Date()
    ordenBloqueada.updated_at = new Date()
    await ordenBloqueada.save({ transaction })
    await writeHistorialOrden(
      'orden_compra',
      orden.id,
      anterior,
      'enviada',
      userId,
      'Orden marcada como enviada para envío de correo',
      transaction
    )
    const solicitud = await SolicitudCompra.findByPk(ordenBloqueada.solicitud_id, {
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
    return { reclamo: 'enviando', anterior }
  })
  if (reclamo.reclamo === 'yaEnviada') {
    return { success: true, alreadySent: true }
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
    // Compensación: el correo no salió, la orden regresa a 'generada' para reintentar
    let compensacionFallida = null
    let revirtioOrden = false
    await sequelize
      .transaction(async (transaction) => {
        const ordenBloqueada = await OrdenCompra.findByPk(orden.id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        })
        if (
          ordenBloqueada &&
          reclamo.anterior === 'generada' &&
          ordenBloqueada.estado === 'enviada'
        ) {
          ordenBloqueada.estado = 'generada'
          ordenBloqueada.correo_reclamo_at = null
          ordenBloqueada.updated_at = new Date()
          await ordenBloqueada.save({ transaction })
          revirtioOrden = true
          await writeHistorialOrden(
            'orden_compra',
            orden.id,
            'enviada',
            'generada',
            userId,
            'Correo al proveedor fallido: la orden regresa a generada para reintentar',
            transaction
          )
        } else if (ordenBloqueada && reclamo.anterior === 'enviada') {
          // Ya venía marcada enviada por el envío interno: solo liberar el reclamo
          ordenBloqueada.correo_reclamo_at = null
          ordenBloqueada.updated_at = new Date()
          await ordenBloqueada.save({ transaction })
        }
        const solicitud = await SolicitudCompra.findByPk(orden.solicitud_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        })
        if (revirtioOrden && solicitud && solicitud.estado === 'enviada_proveedor') {
          solicitud.estado = 'orden_generada'
          solicitud.updated_at = new Date()
          await solicitud.save({ transaction })
          await writeHistorialOrden(
            'solicitud',
            solicitud.id,
            'enviada_proveedor',
            'orden_generada',
            userId,
            'Reversión por correo fallido al proveedor',
            transaction
          )
        }
      })
      .catch(async (compError) => {
        compensacionFallida = compError
        logger.error('No se pudo revertir la orden tras fallar el correo al proveedor', {
          ordenId: orden.id,
          error: compError.message
        })
        // Best-effort: liberar el reclamo para que el reintento pueda reenviar
        await OrdenCompra.update({ correo_reclamo_at: null }, { where: { id: orden.id } })
          .then(([affected]) => {
            if (affected > 0) compensacionFallida = null
          })
          .catch(() => {})
      })
    throw new InternalServerError(
      `No se pudo enviar el correo al proveedor: ${error.message}` +
        (compensacionFallida
          ? '. Además falló la reversión automática: la orden quedó marcada como enviada y podría no haberse enviado; revísala manualmente antes de reenviar.'
          : '')
    )
  }
  await sequelize
    .transaction(async (transaction) => {
      const ordenBloqueada = await OrdenCompra.findByPk(orden.id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
        attributes: ['id', 'correo_reclamo_at']
      })
      if (ordenBloqueada?.correo_reclamo_at) {
        ordenBloqueada.correo_enviado_at = new Date()
        ordenBloqueada.correo_reclamo_at = null
        ordenBloqueada.updated_at = new Date()
        await ordenBloqueada.save({ transaction })
        await writeHistorialOrden(
          'orden_compra',
          orden.id,
          'enviada',
          'enviada',
          userId,
          'Correo enviado al proveedor',
          transaction
        )
      }
    })
    .catch((histError) => {
      // El correo ya salió: si el historial falla se loguea y no se reporta error
      logger.error('No se pudo registrar el envío del correo en el historial de la orden', {
        ordenId: orden.id,
        error: histError.message
      })
    })
  return { success: true, messageId: resultado.messageId }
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
