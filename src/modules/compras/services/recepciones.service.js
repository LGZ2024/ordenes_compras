import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Recepcion } from '../../../models/recepciones.js'
import { ConceptoRecepcion } from '../../../models/conceptos_recepcion.js'
import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { ConceptoOrdenCompra } from '../../../models/conceptos_orden_compra.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Almacen } from '../../../models/almacenes.js'
import { Producto } from '../../../models/productos.js'
import { MovimientoInventario } from '../../../models/movimientos_inventario.js'
import { sumarExistencia } from '../../inventario/services/existencias.service.js'
import { Usuario } from '../../../models/usuarios.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { assertCantidadPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'

const writeHistorialRecepcion = (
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

const nextFolioRecepcion = async (transaction) => {
  const year = new Date().getFullYear()
  // SQL crudo a propósito: incluye filas soft-deleted para no reusar folios
  const [rows] = await sequelize.query('SELECT folio FROM recepciones WHERE folio LIKE :pat', {
    replacements: { pat: `REC-${year}-%` },
    transaction
  })
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2])
    return Number.isInteger(n) && n > acc ? n : acc
  }, 0)
  return `REC-${year}-${String(max + 1).padStart(4, '0')}`
}

const esUniqueFolio = (error) => {
  if (error?.name !== 'SequelizeUniqueConstraintError') return false
  const paths = [
    ...Object.keys(error.fields || {}),
    ...(error.errors || []).map((item) => item.path)
  ]
  return (
    paths.includes('folio') ||
    String(error.original?.sqlMessage || error.message || '').includes('uq_recepciones_folio')
  )
}

// Ruling R1: pendiente = cantidad - Σ cantidad_recibida (recepciones vivas NO rechazadas)
const recibidoExcluyendo = async (conceptoOrdenId, ordenId, excludeId, transaction) => {
  const [rows] = await sequelize.query(
    `SELECT COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE cr.concepto_orden_id = :co
       AND r.orden_compra_id = :ord
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
       AND (:excl IS NULL OR r.id <> :excl)`,
    {
      replacements: { co: conceptoOrdenId, ord: ordenId, excl: excludeId ?? null },
      transaction
    }
  )
  return Number(rows[0].recibido)
}

const pendienteDe = async (concepto, ordenId, excludeId, transaction) => {
  const recibido = await recibidoExcluyendo(concepto.id, ordenId, excludeId, transaction)
  // centavos: comparación entera, sin drift de float
  return Math.round(Number(concepto.cantidad) * 100) - Math.round(recibido * 100)
}

// Estado siempre auto: rechazada = ninguna línea recibida; completa = cobertura acumulada
// de la OC (las otras recepciones + las propias); si no, parcial
const recalcularEstado = async (recepcion, transaction) => {
  const lineas = await ConceptoRecepcion.findAll({
    where: { recepcion_id: recepcion.id },
    transaction
  })
  const conRecibido = lineas.some((l) => Number(l.cantidad_recibida) > 0)
  if (!conRecibido) return 'rechazada'

  const conceptos = await ConceptoOrdenCompra.findAll({
    where: { orden_compra_id: recepcion.orden_compra_id },
    transaction
  })
  for (const concepto of conceptos) {
    const propias = lineas
      .filter((l) => l.concepto_orden_id === concepto.id)
      .reduce((acc, l) => acc + Number(l.cantidad_recibida), 0)
    const ajenas = await recibidoExcluyendo(
      concepto.id,
      recepcion.orden_compra_id,
      recepcion.id,
      transaction
    )
    const ordenadoC = Math.round(Number(concepto.cantidad) * 100)
    const recibidoC = Math.round(propias * 100) + Math.round(ajenas * 100)
    if (recibidoC < ordenadoC) return 'parcial'
  }
  return 'completa'
}

// Tras update/delete de una recepción, las hermanas de la misma orden pueden cambiar
// de estado (la cobertura acumulada se movió): recalcular todas y persistir cambios.
const recalcularHermanas = async (ordenId, userId, transaction) => {
  const hermanas = await Recepcion.findAll({
    where: { orden_compra_id: ordenId },
    transaction
  })
  for (const hermana of hermanas) {
    const estado = await recalcularEstado(hermana, transaction)
    if (estado === hermana.estado) continue
    const anterior = hermana.estado
    hermana.estado = estado
    hermana.updated_at = new Date()
    await hermana.save({ transaction })
    await writeHistorialRecepcion(
      'recepcion',
      hermana.id,
      anterior,
      estado,
      userId,
      null,
      transaction
    )
  }
}

const cargarOrdenEnviada = async (
  ordenId,
  userId,
  transaction,
  mensaje = 'Solo se permiten recepciones para ordenes enviadas'
) => {
  const orden = await OrdenCompra.findByPk(ordenId, {
    include: [
      {
        model: SolicitudCompra,
        as: 'solicitud',
        attributes: ['id', 'empresa_id', 'centro_costo_id']
      }
    ],
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  if (!orden) throw new NotFoundError('Orden no encontrada', { id: ordenId })
  await assertEmpresaAsignada(orden.solicitud.empresa_id, userId)
  if (orden.estado !== 'enviada') {
    throw new ConflictError(mensaje)
  }
  return orden
}

const assertFechaRecepcionValida = (fechaRecepcion, orden) => {
  const fecha = String(fechaRecepcion ?? '').slice(0, 10)
  const fechaOrden = String(orden.fecha_orden ?? '').slice(0, 10)
  if (fechaOrden && fecha < fechaOrden) {
    throw new ValidationError('La fecha de recepción no puede ser anterior a la fecha de la orden')
  }
  const hoy = new Date().toISOString().slice(0, 10)
  if (fecha > hoy) {
    throw new ValidationError('La fecha de recepción no puede ser futura')
  }
}

const assertAlmacenDeOrden = async (almacenId, orden, transaction) => {
  if (almacenId == null) return
  const almacen = await Almacen.findByPk(almacenId, { transaction })
  if (
    !almacen ||
    !almacen.activo ||
    Number(almacen.empresa_id) !== Number(orden.solicitud.empresa_id)
  ) {
    throw new ValidationError('El almacén no pertenece a la empresa de la orden')
  }
}

const round4 = (n) => Math.round(Number(n) * 10000) / 10000

// Validación temprana: si alguna línea recibida es de producto inventariable (cantidad > 0),
// el almacén destino es obligatorio. Servicios y productos no inventariables no lo requieren.
const assertAlmacenSiInventariables = async ({
  conceptosOrden,
  lineas,
  almacenId,
  transaction
}) => {
  const ids = new Set()
  for (const linea of lineas) {
    const co = conceptosOrden.find((c) => c.id === linea.concepto_orden_id)
    if (co?.producto_id && Number(linea.cantidad_recibida) > 0) {
      ids.add(co.producto_id)
    }
  }
  if (!ids.size) return
  const inventariables = await Producto.count({
    where: { id: [...ids], controla_inventario: true },
    transaction
  })
  if (inventariables > 0 && almacenId == null) {
    throw new ValidationError('El almacén es requerido para productos inventariables')
  }
}

// Entrada de inventario por linea recibida de producto con control (misma tx que la recepcion):
// servicio o producto sin control no genera movimiento; cantidad 0 tampoco.
const registrarEntradasInventario = async ({
  conceptosCreados,
  conceptosOrden,
  orden,
  almacenId,
  userId,
  transaction
}) => {
  const ordenPorId = new Map(conceptosOrden.map((c) => [c.id, c]))
  const candidatas = conceptosCreados
    .map((creado) => ({ creado, conceptoOrden: ordenPorId.get(creado.concepto_orden_id) }))
    .filter(
      ({ creado, conceptoOrden }) =>
        conceptoOrden?.producto_id && Number(creado.cantidad_recibida) > 0
    )
  if (!candidatas.length) return 0

  const productos = await Producto.findAll({
    where: { id: [...new Set(candidatas.map((l) => l.conceptoOrden.producto_id))] },
    attributes: ['id', 'controla_inventario'],
    transaction
  })
  const controlIds = new Set(productos.filter((p) => p.controla_inventario).map((p) => p.id))
  const lineas = candidatas.filter((l) => controlIds.has(l.conceptoOrden.producto_id))
  if (!lineas.length) return 0
  if (almacenId == null) {
    throw new ValidationError('El almacén es requerido para productos inventariables')
  }

  const tipoCambio = Number(orden.tipo_cambio_mxn || 1)
  for (const { creado, conceptoOrden } of lineas) {
    const cantidad = Number(creado.cantidad_recibida)
    const costoUnitario = round4(Number(conceptoOrden.precio_unitario) * tipoCambio)
    await MovimientoInventario.create(
      {
        almacen_id: almacenId,
        producto_id: conceptoOrden.producto_id,
        tipo: 'entrada',
        cantidad,
        costo_unitario_mxn: costoUnitario,
        concepto_recepcion_id: creado.id,
        centro_costo_id: orden.solicitud?.centro_costo_id ?? null,
        usuario_id: userId
      },
      { transaction }
    )
    await sumarExistencia(
      almacenId,
      conceptoOrden.producto_id,
      cantidad,
      transaction,
      costoUnitario
    )
  }
  return lineas.length
}

// Recepcion con movimientos ya posteo stock: conceptos/almacen quedan bloqueados
// (update destruye y recrea conceptos); corregir via ajustes de inventario.
const assertRecepcionSinInventario = async (recepcionId, transaction) => {
  const conceptos = await ConceptoRecepcion.findAll({
    where: { recepcion_id: recepcionId },
    attributes: ['id'],
    transaction
  })
  if (!conceptos.length) return
  const conMovimientos = await MovimientoInventario.count({
    where: { concepto_recepcion_id: conceptos.map((c) => c.id) },
    transaction
  })
  if (conMovimientos > 0) {
    throw new ConflictError('La recepción ya generó movimientos de inventario; corrija con ajustes')
  }
}

const validarLineas = async (orden, lineas, excludeId, transaction) => {
  const ids = lineas.map((l) => l.concepto_orden_id)
  if (new Set(ids).size !== ids.length) {
    throw new ValidationError('No se puede repetir un concepto en la recepción')
  }
  const conceptos = await ConceptoOrdenCompra.findAll({
    where: { id: ids, orden_compra_id: orden.id },
    transaction
  })
  if (conceptos.length !== new Set(ids).size) {
    throw new ValidationError('Los conceptos deben pertenecer a la orden')
  }
  const unidadesPorId = new Map()
  const unidadIds = [...new Set(conceptos.map((c) => c.unidad_medida_id).filter(Boolean))]
  if (unidadIds.length) {
    const unidades = await UnidadMedida.findAll({
      where: { id: unidadIds },
      transaction
    })
    for (const unidad of unidades) unidadesPorId.set(unidad.id, unidad)
  }
  for (const linea of lineas) {
    const conceptoU = conceptos.find((c) => c.id === linea.concepto_orden_id)
    const refUnidad = {
      nombre: conceptoU?.descripcion,
      unidadMedida: unidadesPorId.get(conceptoU?.unidad_medida_id) || null
    }
    assertCantidadPorUnidad(refUnidad, linea.cantidad_recibida)
    assertCantidadPorUnidad(refUnidad, linea.cantidad_rechazada || 0)
  }
  for (const linea of lineas) {
    const concepto = conceptos.find((c) => c.id === linea.concepto_orden_id)
    const pendienteC = await pendienteDe(concepto, orden.id, excludeId, transaction)
    const recibidaC = Math.round(Number(linea.cantidad_recibida) * 100)
    if (recibidaC > pendienteC) {
      throw new ValidationError('La cantidad recibida excede la cantidad ordenada')
    }
    const rechazadaC = Math.round(Number(linea.cantidad_rechazada || 0) * 100)
    if (recibidaC + rechazadaC > pendienteC) {
      throw new ValidationError(
        'La cantidad recibida más la rechazada excede la cantidad pendiente'
      )
    }
  }
  return conceptos
}

const recepcionInclude = [
  {
    model: OrdenCompra,
    as: 'orden',
    attributes: ['id', 'folio', 'estado', 'solicitud_id']
  },
  {
    model: Usuario,
    as: 'recibidoPor',
    attributes: ['id', 'nombre_completo']
  },
  {
    model: Almacen,
    as: 'almacen',
    attributes: ['id', 'codigo', 'nombre']
  },
  { model: ConceptoRecepcion, as: 'conceptos' }
]

export async function createRecepcion(data, userId) {
  for (let intento = 0; intento < 10; intento += 1) {
    try {
      return await sequelize.transaction(async (transaction) => {
        const orden = await cargarOrdenEnviada(data.orden_compra_id, userId, transaction)
        assertFechaRecepcionValida(data.fecha_recepcion, orden)
        await assertAlmacenDeOrden(data.almacen_id, orden, transaction)
        const conceptosOrden = await validarLineas(orden, data.conceptos, null, transaction)
        await assertAlmacenSiInventariables({
          conceptosOrden,
          lineas: data.conceptos,
          almacenId: data.almacen_id ?? null,
          transaction
        })

        const folio = await nextFolioRecepcion(transaction)
        const recepcion = await Recepcion.create(
          {
            orden_compra_id: orden.id,
            almacen_id: data.almacen_id ?? null,
            folio,
            fecha_recepcion: data.fecha_recepcion,
            observaciones: data.observaciones ?? null,
            recibido_por: userId,
            estado: 'parcial'
          },
          { transaction }
        )

        const conceptosCreados = await ConceptoRecepcion.bulkCreate(
          data.conceptos.map((linea) => ({
            ...linea,
            recepcion_id: recepcion.id,
            orden_compra_id: orden.id
          })),
          { transaction }
        )

        await registrarEntradasInventario({
          conceptosCreados,
          conceptosOrden,
          orden,
          almacenId: data.almacen_id ?? null,
          userId,
          transaction
        })

        const estado = await recalcularEstado(recepcion, transaction)
        recepcion.estado = estado
        recepcion.updated_at = new Date()
        await recepcion.save({ transaction })
        await writeHistorialRecepcion(
          'recepcion',
          recepcion.id,
          null,
          estado,
          userId,
          'Recepcion creada',
          transaction
        )

        return getRecepcion(recepcion.id, userId, transaction)
      })
    } catch (error) {
      // Retry outside transaction: REPEATABLE-READ keeps MAX(folio) snapshot stale
      // after a concurrent insert, so retrying inside the same tx repeats collision.
      if (esUniqueFolio(error) && intento < 9) continue
      if (esUniqueFolio(error)) {
        throw new ConflictError('No se pudo generar el folio, intente de nuevo')
      }
      throw error
    }
  }
  throw new ConflictError('No se pudo generar el folio, intente de nuevo')
}

export async function updateRecepcion(id, data, userId) {
  return sequelize.transaction(async (transaction) => {
    const recepcion = await Recepcion.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!recepcion) throw new NotFoundError('Recepcion no encontrada', { id })
    const orden = await cargarOrdenEnviada(
      recepcion.orden_compra_id,
      userId,
      transaction,
      'Solo se pueden modificar recepciones de ordenes enviadas'
    )
    // paridad trg_recepciones_validacion_bu (la orden ya está lockeada arriba)

    const cambiaAlmacen =
      data.almacen_id !== undefined &&
      String(data.almacen_id ?? '') !== String(recepcion.almacen_id ?? '')
    if (data.conceptos || cambiaAlmacen) {
      await assertRecepcionSinInventario(recepcion.id, transaction)
    }

    if (data.almacen_id !== undefined) {
      await assertAlmacenDeOrden(data.almacen_id, orden, transaction)
      recepcion.almacen_id = data.almacen_id
    }

    if (data.conceptos) {
      const conceptosOrden = await validarLineas(orden, data.conceptos, recepcion.id, transaction)
      await assertAlmacenSiInventariables({
        conceptosOrden,
        lineas: data.conceptos,
        almacenId: data.almacen_id !== undefined ? data.almacen_id : recepcion.almacen_id,
        transaction
      })
      const existentes = await ConceptoRecepcion.findAll({
        where: { recepcion_id: recepcion.id },
        attributes: ['concepto_orden_id', 'observaciones'],
        transaction
      })
      const observacionesPorConcepto = new Map(
        existentes.map((existente) => [existente.concepto_orden_id, existente.observaciones])
      )
      await ConceptoRecepcion.destroy({
        where: { recepcion_id: recepcion.id },
        force: true,
        transaction
      })
      const conceptosCreados = await ConceptoRecepcion.bulkCreate(
        data.conceptos.map((linea) => ({
          ...linea,
          observaciones:
            linea.observaciones ?? observacionesPorConcepto.get(linea.concepto_orden_id) ?? null,
          recepcion_id: recepcion.id,
          orden_compra_id: orden.id
        })),
        { transaction }
      )
      // Si la recepción no tenía movimientos de inventario (cantidad 0), la edición sí genera entradas
      await registrarEntradasInventario({
        conceptosCreados,
        conceptosOrden,
        orden,
        almacenId: recepcion.almacen_id ?? null,
        userId,
        transaction
      })
    }

    const anterior = recepcion.estado
    const estado = await recalcularEstado(recepcion, transaction)
    if (data.observaciones !== undefined) recepcion.observaciones = data.observaciones
    recepcion.estado = estado
    recepcion.updated_at = new Date()
    await recepcion.save({ transaction })
    if (estado !== anterior) {
      await writeHistorialRecepcion(
        'recepcion',
        recepcion.id,
        anterior,
        estado,
        userId,
        null,
        transaction
      )
    }
    await recalcularHermanas(recepcion.orden_compra_id, userId, transaction)

    return getRecepcion(recepcion.id, userId, transaction)
  })
}

export async function deleteRecepcion(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const recepcion = await Recepcion.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!recepcion) throw new NotFoundError('Recepcion no encontrada', { id })
    await cargarOrdenEnviada(
      recepcion.orden_compra_id,
      userId,
      transaction,
      'Solo se pueden modificar recepciones de ordenes enviadas'
    )
    await assertRecepcionSinInventario(recepcion.id, transaction)
    // sin delete físico (paridad trg_recepciones_validacion_bd): soft-delete
    await recepcion.destroy({ transaction })
    await recalcularHermanas(recepcion.orden_compra_id, userId, transaction)
    return { id: recepcion.id }
  })
}

export async function getRecepcion(id, userId, transaction) {
  const recepcion = await Recepcion.findByPk(id, {
    include: [
      {
        model: OrdenCompra,
        as: 'orden',
        attributes: ['id', 'folio', 'estado', 'solicitud_id'],
        include: [{ model: SolicitudCompra, as: 'solicitud', attributes: ['id', 'empresa_id'] }]
      },
      {
        model: Usuario,
        as: 'recibidoPor',
        attributes: ['id', 'nombre_completo']
      },
      {
        model: Almacen,
        as: 'almacen',
        attributes: ['id', 'codigo', 'nombre']
      },
      {
        model: ConceptoRecepcion,
        as: 'conceptos',
        include: [
          {
            model: ConceptoOrdenCompra,
            as: 'conceptoOrden',
            attributes: ['id', 'descripcion', 'cantidad', 'unidad_medida_id'],
            include: [
              {
                model: UnidadMedida,
                as: 'unidadMedida',
                attributes: ['permite_decimales']
              }
            ]
          }
        ]
      }
    ],
    transaction
  })
  if (!recepcion) throw new NotFoundError('Recepcion no encontrada', { id })
  await assertEmpresaAsignada(recepcion.orden.solicitud.empresa_id, userId)
  const historial = await HistorialEstado.findAll({
    where: { entidad: 'recepcion', entidad_id: recepcion.id },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })
  const conceptoIds = (recepcion.conceptos || []).map((concepto) => concepto.id)
  const movimientos = conceptoIds.length
    ? await MovimientoInventario.count({
        where: { concepto_recepcion_id: conceptoIds },
        transaction
      })
    : 0
  return { ...recepcion.toJSON(), historial, tiene_movimientos: movimientos > 0 }
}

export async function listRecepciones(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado', 'orden_compra_id'],
    allowedSorts: ['id', 'fecha_recepcion', 'folio'],
    defaultSort: [['id', 'DESC']]
  })

  if (scope.vacio) return { rows: [], count: 0, page, limit }

  const ordenes = await OrdenCompra.findAll({
    attributes: ['id'],
    include: [
      {
        model: SolicitudCompra,
        as: 'solicitud',
        attributes: [],
        required: true,
        where: { empresa_id: scope.ids }
      }
    ]
  })
  const ordenIds = ordenes.map((o) => o.id)
  if (!ordenIds.length) return { rows: [], count: 0, page, limit }

  if (query.orden_compra_id) {
    const requested = Number(query.orden_compra_id)
    if (!ordenIds.includes(requested)) return { rows: [], count: 0, page, limit }
    where.orden_compra_id = requested
  } else {
    where.orden_compra_id = ordenIds
  }

  if (query.search) {
    where.folio = { [Op.like]: `%${query.search}%` }
  }

  const { rows, count } = await Recepcion.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: recepcionInclude.filter((inc) => inc.as !== 'conceptos')
  })
  return { rows, count, page, limit }
}

export async function recepcionesOpcionesOrdenes(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  if (scope.vacio) return []

  const ordenes = await OrdenCompra.findAll({
    where: { estado: 'enviada' },
    attributes: ['id', 'folio', 'fecha_orden'],
    order: [['id', 'DESC']],
    include: [
      {
        model: SolicitudCompra,
        as: 'solicitud',
        attributes: ['id', 'folio', 'empresa_id'],
        required: true,
        where: { empresa_id: scope.ids }
      },
      { model: Proveedor, as: 'proveedor', attributes: ['id', 'razon_social'] },
      {
        model: ConceptoOrdenCompra,
        as: 'conceptos',
        attributes: ['id', 'descripcion', 'cantidad', 'tipo_concepto', 'producto_id'],
        include: [
          {
            model: UnidadMedida,
            as: 'unidadMedida',
            attributes: ['permite_decimales']
          }
        ]
      }
    ]
  })
  if (!ordenes.length) return []

  const ordenIds = ordenes.map((orden) => orden.id)
  const [recibidos] = await sequelize.query(
    `SELECT cr.concepto_orden_id, SUM(cr.cantidad_recibida) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE r.orden_compra_id IN (:ordenIds)
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
     GROUP BY cr.concepto_orden_id`,
    { replacements: { ordenIds } }
  )
  const recibidoPorConcepto = new Map(
    recibidos.map((row) => [Number(row.concepto_orden_id), Number(row.recibido)])
  )

  const productoIds = [
    ...new Set(
      ordenes.flatMap((o) =>
        (o.conceptos || []).filter((c) => c.producto_id).map((c) => c.producto_id)
      )
    )
  ]
  const controlPorProducto = new Map()
  if (productoIds.length) {
    const prods = await Producto.findAll({
      where: { id: productoIds },
      attributes: ['id', 'controla_inventario']
    })
    for (const p of prods) controlPorProducto.set(p.id, p.controla_inventario === true)
  }

  return ordenes
    .map((orden) => {
      const conceptos = (orden.conceptos || [])
        .map((concepto) => {
          const pendienteC =
            Math.round(Number(concepto.cantidad) * 100) -
            Math.round((recibidoPorConcepto.get(concepto.id) || 0) * 100)
          return {
            ...concepto.toJSON(),
            pendiente: Math.max(0, pendienteC) / 100,
            controla_inventario: controlPorProducto.get(concepto.producto_id) === true
          }
        })
        .filter((concepto) => concepto.pendiente > 0)
      return {
        id: orden.id,
        folio: orden.folio,
        fecha_orden: orden.fecha_orden,
        solicitud: orden.solicitud,
        proveedor: orden.proveedor,
        conceptos
      }
    })
    .filter((orden) => orden.conceptos.length > 0)
}
