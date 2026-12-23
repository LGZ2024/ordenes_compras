import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Cotizacion } from '../../../models/cotizaciones.js'
import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { ConceptoCotizacion } from '../../../models/conceptos_cotizacion.js'
import { ConceptoCotizacionImpuesto } from '../../../models/conceptos_cotizacion_impuestos.js'
import { ConceptoSolicitud } from '../../../models/conceptos_solicituds.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { Proveedor } from '../../../models/proveedores.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { resolverMonedaYTipoCambio } from '../../catalogs/services/monedas.service.js'
import { asegurarPrecioReferenciaProveedor } from '../../catalogs/services/proveedores.service.js'
import { mulDivRound, mulRound, round4Exact } from '../../../shared/utils/decimalExacto.js'

const assertCondicionActivaSiExiste = async (condicionPagoId, transaction) => {
  if (condicionPagoId == null) return
  const condicion = await CondicionPago.findByPk(condicionPagoId, { transaction })
  if (!condicion || !condicion.activo) {
    throw new ValidationError('La condición de pago no existe o está inactiva')
  }
}
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { assertCantidadesPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'

// Redondeo exacto BigInt (paridad ROUND half-up de MySQL); los productos usan mulRound
const round4 = round4Exact

const cotizacionInclude = [
  { model: SolicitudCompra, as: 'solicitud', attributes: ['id', 'folio', 'estado', 'empresa_id'] },
  {
    model: Proveedor,
    as: 'proveedor',
    attributes: ['id', 'razon_social', 'nombre_comercial']
  },
  { model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre'] }
]

const detailInclude = [
  ...cotizacionInclude,
  {
    model: ConceptoCotizacion,
    as: 'conceptos',
    include: [
      { model: ConceptoCotizacionImpuesto, as: 'impuestosDetalle' },
      { model: UnidadMedida, as: 'unidadMedida', attributes: ['id', 'codigo', 'nombre'] },
      { model: ConceptoSolicitud, as: 'conceptoSolicitud', attributes: ['id', 'descripcion'] }
    ]
  }
]

const writeHistorial = (entidad, entidadId, anterior, nuevo, userId, comentario, transaction) =>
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

const importeDeImpuesto = (impuesto, cantidad) => {
  if (impuesto.tipo_factor === 'exento') return 0
  if (impuesto.tipo_factor === 'cuota') return mulRound(cantidad || 0, impuesto.tasa_cuota)
  return mulDivRound(impuesto.base, impuesto.tasa_cuota, 100)
}

const buildConceptos = (conceptosInput) =>
  conceptosInput.map((concepto) => {
    const base = mulRound(concepto.cantidad, concepto.precio_unitario)
    // I11: el servidor deriva la base; el `base` del cliente se ignora
    const impuestos = (concepto.impuestos || []).map((impuesto) => ({
      ...impuesto,
      base,
      importe: importeDeImpuesto({ ...impuesto, base }, concepto.cantidad)
    }))
    const impuestosSum = round4(
      impuestos
        .filter((imp) => imp.tipo_impuesto === 'traslado')
        .reduce((acc, imp) => acc + imp.importe, 0)
    )
    const retencionesSum = round4(
      impuestos
        .filter((imp) => imp.tipo_impuesto === 'retencion')
        .reduce((acc, imp) => acc + imp.importe, 0)
    )
    return {
      data: {
        concepto_solicitud_id: concepto.concepto_solicitud_id ?? null,
        unidad_medida_id: concepto.unidad_medida_id ?? null,
        tipo_concepto: concepto.tipo_concepto,
        producto_id: concepto.producto_id ?? null,
        servicio_id: concepto.servicio_id ?? null,
        descripcion: concepto.descripcion,
        cantidad: concepto.cantidad,
        precio_unitario: concepto.precio_unitario,
        impuestos: impuestosSum,
        retenciones: retencionesSum,
        total: round4(base + impuestosSum - retencionesSum)
      },
      impuestos,
      base
    }
  })

const assertSolicitudCotizable = async (solicitudId, userId) => {
  const solicitud = await SolicitudCompra.findByPk(solicitudId)
  if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id: solicitudId })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)
  if (!['aprobada', 'en_cotizacion'].includes(solicitud.estado)) {
    throw new ValidationError('La solicitud debe estar aprobada o en cotización')
  }
  if (solicitud.requiere_cotizacion === false) {
    throw new ConflictError('La solicitud directa no requiere cotización')
  }
  return solicitud
}

const assertCitasValidas = async (solicitudId, conceptosInput) => {
  const sinCita = conceptosInput.filter((concepto) => concepto.concepto_solicitud_id == null)
  if (sinCita.length) {
    throw new ValidationError('Todos los conceptos deben citar un renglón de la solicitud')
  }
  const citados = conceptosInput.map((concepto) => Number(concepto.concepto_solicitud_id))
  if (new Set(citados).size !== citados.length) {
    throw new ValidationError(
      'No se puede repetir el mismo renglón de la solicitud en la cotización'
    )
  }
  const propios = await ConceptoSolicitud.findAll({
    where: { solicitud_id: solicitudId },
    attributes: ['id', 'cantidad', 'tipo_concepto', 'producto_id', 'servicio_id']
  })
  const porId = new Map(propios.map((concepto) => [Number(concepto.id), concepto]))
  for (const concepto of conceptosInput) {
    const propio = porId.get(Number(concepto.concepto_solicitud_id))
    if (!propio) {
      throw new ValidationError('El renglón citado no pertenece a la solicitud')
    }
    if (Number(concepto.cantidad) > Number(propio.cantidad)) {
      throw new ValidationError(
        'La cantidad no puede exceder la cantidad del renglón de la solicitud'
      )
    }
    if (concepto.tipo_concepto !== propio.tipo_concepto) {
      throw new ValidationError('El tipo de concepto debe coincidir con el renglón de la solicitud')
    }
    const referencia =
      concepto.tipo_concepto === 'producto' ? concepto.producto_id : concepto.servicio_id
    const referenciaPropia =
      propio.tipo_concepto === 'producto' ? propio.producto_id : propio.servicio_id
    if (Number(referencia) !== Number(referenciaPropia)) {
      throw new ValidationError(
        'El producto/servicio debe coincidir con el renglón de la solicitud'
      )
    }
  }
}

export async function listCotizaciones(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado'],
    allowedSorts: ['id', 'fecha_cotizacion', 'numero_cotizacion'],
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
    where[Op.or] = [
      { numero_cotizacion: { [Op.like]: term } },
      { '$proveedor.razon_social$': { [Op.like]: term } },
      { '$proveedor.nombre_comercial$': { [Op.like]: term } }
    ]
  }

  const { rows, count } = await Cotizacion.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: cotizacionInclude
  })
  return { rows, count, page, limit }
}

export async function getCotizacion(id, userId, transaction) {
  const cotizacion = await Cotizacion.findByPk(id, { include: detailInclude, transaction })
  if (!cotizacion) throw new NotFoundError('Cotización no encontrada', { id })
  await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)
  const historial = await HistorialEstado.findAll({
    where: { entidad: 'cotizacion', entidad_id: id },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })
  return { ...cotizacion.toJSON(), historial }
}

export async function createCotizacion(data, userId) {
  const solicitud = await assertSolicitudCotizable(data.solicitud_id, userId)
  await assertCitasValidas(solicitud.id, data.conceptos)
  await assertCantidadesPorUnidad(data.conceptos)
  const proveedor = await Proveedor.findByPk(data.proveedor_id)
  if (!proveedor) throw new NotFoundError('Proveedor no encontrado', { id: data.proveedor_id })
  if (!proveedor.activo) throw new ValidationError('El proveedor está inactivo')
  await assertCondicionActivaSiExiste(data.condicion_pago_id)

  const { tipo_cambio_mxn: tipoCambio, decimales: decimalesMoneda } =
    await resolverMonedaYTipoCambio(data.moneda || 'MXN')
  const moneda = String(data.moneda || 'MXN')
    .trim()
    .toUpperCase()

  const built = buildConceptos(data.conceptos)
  const subtotal = round4(built.reduce((acc, c) => acc + c.base, 0))
  const impuestos = round4(built.reduce((acc, c) => acc + c.data.impuestos, 0))
  const retenciones = round4(built.reduce((acc, c) => acc + c.data.retenciones, 0))
  const total = round4(subtotal + impuestos - retenciones)

  return sequelize
    .transaction(async (transaction) => {
      // Re-read + lock de la solicitud dentro de tx: si cambió a rechazada/aprobada
      // concurrentemente →409 en vez de crear con estado obsoleto (T1 TOCTOU)
      const solicitudActual = await SolicitudCompra.findByPk(solicitud.id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      if (!solicitudActual || !['aprobada', 'en_cotizacion'].includes(solicitudActual.estado)) {
        throw new ConflictError('La solicitud cambio de estado, intente de nuevo')
      }
      const duplicada = await Cotizacion.findOne({
        where: { solicitud_id: solicitudActual.id, proveedor_id: proveedor.id },
        transaction
      })
      if (duplicada) {
        throw new ConflictError('El proveedor ya tiene una cotización para esta solicitud')
      }

      const cotizacion = await Cotizacion.create(
        {
          solicitud_id: solicitudActual.id,
          proveedor_id: proveedor.id,
          numero_cotizacion: data.numero_cotizacion ?? null,
          fecha_cotizacion: data.fecha_cotizacion ?? null,
          fecha_vigencia: data.fecha_vigencia ?? null,
          dias_entrega: data.dias_entrega ?? null,
          condicion_pago_id: data.condicion_pago_id ?? null,
          moneda,
          decimales_moneda: decimalesMoneda,
          tipo_cambio_mxn: tipoCambio,
          subtotal,
          impuestos,
          retenciones,
          total,
          estado: 'borrador'
        },
        { transaction }
      )

      for (const item of built) {
        const concepto = await ConceptoCotizacion.create(
          { ...item.data, cotizacion_id: cotizacion.id },
          { transaction }
        )
        if (item.impuestos.length) {
          await ConceptoCotizacionImpuesto.bulkCreate(
            item.impuestos.map((imp) => ({ ...imp, concepto_cotizacion_id: concepto.id })),
            { transaction }
          )
        }
        await asegurarPrecioReferenciaProveedor(
          {
            proveedorId: proveedor.id,
            tipoConcepto: item.data.tipo_concepto,
            referenciaId: item.data.producto_id || item.data.servicio_id,
            precioUnitario: item.data.precio_unitario,
            moneda,
            diasEntrega: data.dias_entrega ?? null
          },
          transaction
        )
      }

      if (solicitudActual.estado === 'aprobada') {
        solicitudActual.estado = 'en_cotizacion'
        solicitudActual.updated_at = new Date()
        await solicitudActual.save({ transaction })
        await writeHistorial(
          'solicitud',
          solicitudActual.id,
          'aprobada',
          'en_cotizacion',
          userId,
          'Primera cotización creada',
          transaction
        )
      }
      await writeHistorial(
        'cotizacion',
        cotizacion.id,
        null,
        'borrador',
        userId,
        'Cotización creada',
        transaction
      )

      return getCotizacion(cotizacion.id, userId, transaction)
    })
    .catch((error) => {
      throw toConflict(
        error,
        'Renglón duplicado: cada renglón de la solicitud solo se cotiza una vez'
      )
    })
}

// Nueva versión (dump trg_cotizaciones_validacion_bi): derivada de la última
// recibida/rechazada sin orden, numero_version = anterior + 1, un solo hijo.
export async function nuevaVersionCotizacion(id, userId) {
  try {
    return await sequelize.transaction(async (transaction) => {
      const previa = await Cotizacion.findByPk(id, { attributes: ['solicitud_id'], transaction })
      if (!previa) throw new NotFoundError('Cotización no encontrada', { id })

      // Lock orden global solicitud→cotización (paridad create/seleccionar)
      const solicitudActual = await SolicitudCompra.findByPk(previa.solicitud_id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      await assertEmpresaAsignada(solicitudActual.empresa_id, userId)
      if (!['aprobada', 'en_cotizacion'].includes(solicitudActual.estado)) {
        throw new ValidationError('La solicitud debe estar aprobada o en cotización')
      }

      const anterior = await Cotizacion.findByPk(id, {
        include: [
          {
            model: ConceptoCotizacion,
            as: 'conceptos',
            include: [{ model: ConceptoCotizacionImpuesto, as: 'impuestosDetalle' }]
          }
        ],
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      if (!['recibida', 'rechazada'].includes(anterior.estado)) {
        throw new ConflictError(
          'Solo se puede crear una nueva versión desde una cotización recibida o rechazada'
        )
      }
      const conOrden = await OrdenCompra.count({
        where: { cotizacion_id: anterior.id },
        transaction
      })
      if (conOrden > 0) {
        throw new ConflictError('La cotización ya tiene una orden; no se puede versionar')
      }
      const hija = await Cotizacion.findOne({
        where: { cotizacion_anterior_id: anterior.id },
        transaction
      })
      if (hija) {
        throw new ConflictError('Esta cotización ya tiene una nueva versión')
      }

      const conceptosInput = anterior.conceptos.map((c) => ({
        concepto_solicitud_id: c.concepto_solicitud_id ?? null,
        unidad_medida_id: c.unidad_medida_id ?? null,
        tipo_concepto: c.tipo_concepto,
        producto_id: c.producto_id ?? null,
        servicio_id: c.servicio_id ?? null,
        descripcion: c.descripcion,
        cantidad: Number(c.cantidad),
        precio_unitario: Number(c.precio_unitario),
        impuestos: (c.impuestosDetalle || []).map((imp) => ({
          codigo_impuesto: imp.codigo_impuesto,
          tipo_impuesto: imp.tipo_impuesto,
          tipo_factor: imp.tipo_factor,
          tasa_cuota: imp.tasa_cuota != null ? Number(imp.tasa_cuota) : null,
          base: Number(imp.base)
        }))
      }))
      const proveedorPrevia = await Proveedor.findByPk(anterior.proveedor_id, { transaction })
      if (!proveedorPrevia || !proveedorPrevia.activo) {
        throw new ValidationError('El proveedor está inactivo; no se puede crear una nueva versión')
      }
      const { tipo_cambio_mxn: tipoCambioNueva, decimales: decimalesNueva } =
        await resolverMonedaYTipoCambio(anterior.moneda)
      await assertCitasValidas(anterior.solicitud_id, conceptosInput)
      await assertCantidadesPorUnidad(conceptosInput, { transaction })
      await assertCondicionActivaSiExiste(anterior.condicion_pago_id, transaction)
      const built = buildConceptos(conceptosInput)
      const subtotal = round4(built.reduce((acc, c) => acc + c.base, 0))
      const impuestos = round4(built.reduce((acc, c) => acc + c.data.impuestos, 0))
      const retenciones = round4(built.reduce((acc, c) => acc + c.data.retenciones, 0))

      const nueva = await Cotizacion.create(
        {
          solicitud_id: anterior.solicitud_id,
          proveedor_id: anterior.proveedor_id,
          numero_version: anterior.numero_version + 1,
          cotizacion_anterior_id: anterior.id,
          numero_cotizacion: anterior.numero_cotizacion,
          fecha_cotizacion: new Date().toISOString().slice(0, 10),
          fecha_vigencia:
            anterior.fecha_vigencia &&
            anterior.fecha_vigencia >= new Date().toISOString().slice(0, 10)
              ? anterior.fecha_vigencia
              : null,
          dias_entrega: anterior.dias_entrega,
          condicion_pago_id: anterior.condicion_pago_id,
          moneda: anterior.moneda,
          decimales_moneda: decimalesNueva,
          tipo_cambio_mxn: tipoCambioNueva,
          subtotal,
          impuestos,
          retenciones,
          total: round4(subtotal + impuestos - retenciones),
          estado: 'borrador',
          created_by: userId
        },
        { transaction }
      )
      for (const item of built) {
        const concepto = await ConceptoCotizacion.create(
          { ...item.data, cotizacion_id: nueva.id },
          { transaction }
        )
        if (item.impuestos.length) {
          await ConceptoCotizacionImpuesto.bulkCreate(
            item.impuestos.map((imp) => ({ ...imp, concepto_cotizacion_id: concepto.id })),
            { transaction }
          )
        }
        await asegurarPrecioReferenciaProveedor(
          {
            proveedorId: anterior.proveedor_id,
            tipoConcepto: item.data.tipo_concepto,
            referenciaId: item.data.producto_id || item.data.servicio_id,
            precioUnitario: item.data.precio_unitario,
            moneda: anterior.moneda,
            diasEntrega: anterior.dias_entrega ?? null
          },
          transaction
        )
      }
      await writeHistorial(
        'cotizacion',
        nueva.id,
        null,
        'borrador',
        userId,
        `Nueva versión de cotización ${anterior.id}`,
        transaction
      )
      return getCotizacion(nueva.id, userId, transaction)
    })
  } catch (error) {
    throw toConflict(error, 'Esta cotización ya tiene una nueva versión')
  }
}

const cargarCotizacionConLockOrdenado = async (id, transaction) => {
  const previa = await Cotizacion.findByPk(id, {
    attributes: ['id', 'solicitud_id'],
    transaction
  })
  if (!previa) throw new NotFoundError('Cotización no encontrada', { id })
  await SolicitudCompra.findByPk(previa.solicitud_id, {
    attributes: ['id'],
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  const cotizacion = await Cotizacion.findByPk(id, {
    include: cotizacionInclude,
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  if (!cotizacion) throw new NotFoundError('Cotización no encontrada', { id })
  return cotizacion
}

export async function updateCotizacion(id, data, userId) {
  return sequelize.transaction(async (transaction) => {
    // Re-read + lock dentro de tx: un cambio de estado concurrente →409 (T1 TOCTOU)
    const cotizacion = await cargarCotizacionConLockOrdenado(id, transaction)
    await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)
    if (cotizacion.estado !== 'borrador') {
      throw new ConflictError('Solo se puede editar una cotización en borrador')
    }
    if (data.conceptos) {
      await assertCitasValidas(cotizacion.solicitud_id, data.conceptos)
      await assertCantidadesPorUnidad(data.conceptos, { transaction })
    }

    if (data.condicion_pago_id !== undefined) {
      await assertCondicionActivaSiExiste(data.condicion_pago_id)
    }
    const moneda = String(data.moneda ?? cotizacion.moneda)
      .trim()
      .toUpperCase()
    // Solo re-resolver catálogo si la moneda cambia; si no, conservar snapshot guardado
    const monedaCambia = moneda !== String(cotizacion.moneda || '').toUpperCase()
    const { tipo_cambio_mxn: tipoCambio, decimales: decimalesMoneda } = monedaCambia
      ? await resolverMonedaYTipoCambio(moneda)
      : {
          tipo_cambio_mxn: cotizacion.tipo_cambio_mxn,
          decimales: cotizacion.decimales_moneda
        }

    const built = data.conceptos ? buildConceptos(data.conceptos) : null
    const subtotal = built
      ? round4(built.reduce((acc, c) => acc + c.base, 0))
      : Number(cotizacion.subtotal)
    const impuestos = built
      ? round4(built.reduce((acc, c) => acc + c.data.impuestos, 0))
      : Number(cotizacion.impuestos)
    const retenciones = built
      ? round4(built.reduce((acc, c) => acc + c.data.retenciones, 0))
      : Number(cotizacion.retenciones)
    const total = round4(subtotal + impuestos - retenciones)

    const fields = { ...data }
    delete fields.conceptos
    Object.assign(cotizacion, fields, {
      moneda,
      decimales_moneda: decimalesMoneda,
      tipo_cambio_mxn: tipoCambio,
      subtotal,
      impuestos,
      retenciones,
      total
    })
    cotizacion.updated_at = new Date()
    await cotizacion.save({ transaction })

    if (built) {
      await ConceptoCotizacion.destroy({
        where: { cotizacion_id: cotizacion.id },
        force: true,
        transaction
      })
      for (const item of built) {
        const concepto = await ConceptoCotizacion.create(
          { ...item.data, cotizacion_id: cotizacion.id },
          { transaction }
        )
        if (item.impuestos.length) {
          await ConceptoCotizacionImpuesto.bulkCreate(
            item.impuestos.map((imp) => ({ ...imp, concepto_cotizacion_id: concepto.id })),
            { transaction }
          )
        }
        await asegurarPrecioReferenciaProveedor(
          {
            proveedorId: cotizacion.proveedor_id,
            tipoConcepto: item.data.tipo_concepto,
            referenciaId: item.data.producto_id || item.data.servicio_id,
            precioUnitario: item.data.precio_unitario,
            moneda,
            diasEntrega: data.dias_entrega ?? cotizacion.dias_entrega ?? null
          },
          transaction
        )
      }
    }
    return getCotizacion(cotizacion.id, userId, transaction)
  })
}

export async function deleteCotizacion(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const cotizacion = await Cotizacion.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!cotizacion) throw new NotFoundError('Cotización no encontrada', { id })
    await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)
    if (cotizacion.estado !== 'borrador') {
      throw new ConflictError('Solo se puede eliminar una cotización en borrador')
    }
    const hija = await Cotizacion.findOne({
      where: { cotizacion_anterior_id: cotizacion.id },
      transaction
    })
    if (hija) {
      throw new ConflictError('No se puede eliminar una cotización con nueva versión')
    }
    const conceptos = await ConceptoCotizacion.findAll({
      where: { cotizacion_id: cotizacion.id },
      attributes: ['id'],
      transaction
    })
    const conceptoIds = conceptos.map((concepto) => concepto.id)
    if (conceptoIds.length) {
      await ConceptoCotizacionImpuesto.destroy({
        where: { concepto_cotizacion_id: conceptoIds },
        transaction
      })
      await ConceptoCotizacion.destroy({ where: { id: conceptoIds }, force: true, transaction })
    }
    // force: el soft-delete dejaría el UNIQUE (solicitud, proveedor, versión) ocupado
    // e impediría recrear la misma cotización en borrador
    await cotizacion.destroy({ force: true, transaction })
    return cotizacion
  })
}

export async function seleccionarCotizacion(id, userId) {
  return sequelize.transaction(async (transaction) => {
    // Orden de locks global solicitud→quote (paridad createOrden/decidir; sin deadlocks)
    const quoteInicial = await Cotizacion.findByPk(id, {
      attributes: ['id', 'solicitud_id'],
      transaction
    })
    if (!quoteInicial) throw new NotFoundError('Cotización no encontrada', { id })
    const solicitud = await SolicitudCompra.findByPk(quoteInicial.solicitud_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!solicitud)
      throw new NotFoundError('Solicitud no encontrada', { id: quoteInicial.solicitud_id })

    const cotizacion = await Cotizacion.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!cotizacion) throw new NotFoundError('Cotización no encontrada', { id })
    await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)
    if (cotizacion.estado !== 'recibida') {
      throw new ConflictError('Solo se puede seleccionar una cotización recibida')
    }
    if (!['en_cotizacion', 'proveedor_seleccionado'].includes(solicitud.estado)) {
      throw new ConflictError('La solicitud no admite cambios de cotización en su estado actual')
    }

    // Libera el UNIQUE de "una seleccionada por solicitud" y deja historial del demote (I16)
    // Con lock: dos selecciones concurrentes serializan en vez de chocar con UNIQUE a mitad de tx
    const anteriores = await Cotizacion.findAll({
      where: {
        solicitud_id: cotizacion.solicitud_id,
        estado: 'seleccionada',
        id: { [Op.ne]: cotizacion.id }
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    // Guard paridad trg_cotizacion_validacion_bu: ninguna quote ligada a una
    // orden activa puede cambiar de estado (target ni demote)
    const quoteIds = [cotizacion.id, ...anteriores.map((a) => a.id)]
    const conOrdenActiva = await OrdenCompra.findAll({
      where: {
        cotizacion_id: quoteIds,
        estado: { [Op.notIn]: ['cancelada', 'rechazada'] }
      },
      attributes: ['id'],
      transaction
    })
    if (conOrdenActiva.length) {
      throw new ConflictError('No se puede cambiar el estado de una cotizacion ligada a una orden')
    }
    for (const previa of anteriores) {
      previa.estado = 'rechazada'
      previa.updated_at = new Date()
      await previa.save({ transaction })
      await writeHistorial(
        'cotizacion',
        previa.id,
        'seleccionada',
        'rechazada',
        userId,
        'Desplazada por otra selección',
        transaction
      )
    }

    const anterior = cotizacion.estado
    cotizacion.estado = 'seleccionada'
    cotizacion.updated_at = new Date()
    await cotizacion.save({ transaction })
    await writeHistorial(
      'cotizacion',
      cotizacion.id,
      anterior,
      'seleccionada',
      userId,
      null,
      transaction
    )

    if (solicitud.estado !== 'proveedor_seleccionado') {
      const prev = solicitud.estado
      solicitud.estado = 'proveedor_seleccionado'
      solicitud.updated_at = new Date()
      await solicitud.save({ transaction })
      await writeHistorial(
        'solicitud',
        solicitud.id,
        prev,
        'proveedor_seleccionado',
        userId,
        'Cotización seleccionada',
        transaction
      )
    }

    return getCotizacion(cotizacion.id, userId, transaction)
  })
}

export async function rechazarCotizacion(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const cotizacion = await cargarCotizacionConLockOrdenado(id, transaction)
    await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)
    if (!['borrador', 'recibida'].includes(cotizacion.estado)) {
      throw new ConflictError('Solo se puede rechazar una cotización en borrador o recibida')
    }
    const anterior = cotizacion.estado
    cotizacion.estado = 'rechazada'
    cotizacion.updated_at = new Date()
    await cotizacion.save({ transaction })
    await writeHistorial(
      'cotizacion',
      cotizacion.id,
      anterior,
      'rechazada',
      userId,
      null,
      transaction
    )
    return getCotizacion(cotizacion.id, userId, transaction)
  })
}

export async function recibirCotizacion(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const cotizacion = await cargarCotizacionConLockOrdenado(id, transaction)
    await assertEmpresaAsignada(cotizacion.solicitud.empresa_id, userId)
    if (cotizacion.estado !== 'borrador') {
      throw new ConflictError('Solo se puede recibir una cotización en borrador')
    }
    const totalConceptos = await ConceptoCotizacion.count({
      where: { cotizacion_id: cotizacion.id },
      transaction
    })
    if (!totalConceptos) {
      throw new ValidationError('La cotizacion debe tener al menos un concepto antes de recibirse')
    }
    const faltantes = []
    if (!cotizacion.fecha_vigencia) faltantes.push('vigencia')
    else if (cotizacion.fecha_cotizacion && cotizacion.fecha_vigencia < cotizacion.fecha_cotizacion)
      faltantes.push('vigencia (anterior a la fecha de cotización)')
    if (cotizacion.dias_entrega == null) faltantes.push('días de entrega')
    // La condición de pago se captura en la orden; ya no bloquea recibir la cotización
    if (cotizacion.moneda !== 'MXN' && !(Number(cotizacion.tipo_cambio_mxn) > 0)) {
      faltantes.push('tipo de cambio')
    }
    if (faltantes.length) {
      throw new ValidationError(
        `Faltan términos para recibir la cotización: ${faltantes.join(', ')}`
      )
    }
    cotizacion.estado = 'recibida'
    cotizacion.updated_at = new Date()
    await cotizacion.save({ transaction })
    await writeHistorial(
      'cotizacion',
      cotizacion.id,
      'borrador',
      'recibida',
      userId,
      null,
      transaction
    )
    return getCotizacion(cotizacion.id, userId, transaction)
  })
}

export async function solicitudesOpciones(userId) {
  const scope = await empresaScope(userId, undefined)
  if (scope.vacio) return []
  const solicitudes = await SolicitudCompra.findAll({
    where: {
      empresa_id: scope.ids,
      requiere_cotizacion: true,
      estado: { [Op.in]: ['aprobada', 'en_cotizacion'] }
    },
    order: [['id', 'DESC']],
    include: [
      {
        model: (await import('../../../models/empresas.js')).Empresa,
        as: 'empresa',
        attributes: ['id', 'nombre']
      },
      {
        model: ConceptoSolicitud,
        as: 'conceptos',
        attributes: [
          'id',
          'descripcion',
          'cantidad',
          'unidad_medida_id',
          'precio_estimado',
          'moneda_estimacion',
          'tipo_concepto',
          'producto_id',
          'servicio_id'
        ]
      }
    ]
  })
  return solicitudes
}
