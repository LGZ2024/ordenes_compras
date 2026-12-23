import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { InventarioExistencia } from '../../../models/inventario_existencias.js'
import { MovimientoInventario } from '../../../models/movimientos_inventario.js'
import { Almacen } from '../../../models/almacenes.js'
import { Producto } from '../../../models/productos.js'
import { CentroCosto } from '../../../models/centros_costos.js'
import { Empresa } from '../../../models/empresas.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { Usuario } from '../../../models/usuarios.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { sumarExistencia } from './existencias.service.js'
import { assertCantidadPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'

const almacenInclude = (empresaIds) => ({
  model: Almacen,
  as: 'almacen',
  required: true,
  attributes: ['id', 'codigo', 'nombre', 'empresa_id'],
  where: { empresa_id: empresaIds },
  include: [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]
})

const escapeLike = (value) =>
  String(value ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll('%', '\\%')
    .replaceAll('_', '\\_')

const productoInclude = {
  model: Producto,
  as: 'producto',
  attributes: ['id', 'sku', 'nombre', 'unidad_medida_id', 'activo', 'controla_inventario'],
  include: [
    {
      model: UnidadMedida,
      as: 'unidadMedida',
      attributes: ['id', 'codigo', 'nombre', 'permite_decimales']
    }
  ]
}

const movimientoInclude = (empresaIds) => [
  almacenInclude(empresaIds),
  {
    model: Producto,
    as: 'producto',
    attributes: ['id', 'sku', 'nombre', 'unidad_medida_id']
  },
  { model: Usuario, as: 'usuario', attributes: ['id', 'usuario', 'nombre_completo'] },
  { model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] }
]

export async function listExistencias(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['almacen_id', 'producto_id'],
    allowedSorts: ['cantidad_existente', 'updated_at'],
    defaultSort: [['updated_at', 'DESC']]
  })

  if (scope.vacio) return { rows: [], count: 0, page, limit }

  if (query.search) {
    const term = `%${escapeLike(query.search)}%`
    const encontrados = await Producto.findAll({
      where: { [Op.or]: [{ nombre: { [Op.like]: term } }, { sku: { [Op.like]: term } }] },
      attributes: ['id']
    })
    const ids = encontrados.map((p) => p.id)
    if (where.producto_id !== undefined) {
      where.producto_id = ids.includes(Number(where.producto_id)) ? where.producto_id : []
    } else {
      where.producto_id = ids
    }
    if (!ids.length && where.producto_id !== undefined && where.producto_id.length === 0) {
      return { rows: [], count: 0, page, limit }
    }
  }

  const { rows, count } = await InventarioExistencia.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: [almacenInclude(scope.ids), productoInclude]
  })
  const rowsConValor = rows.map((row) => {
    const json = row.toJSON()
    return {
      ...json,
      valor_total:
        Math.round(Number(json.cantidad_existente) * Number(json.costo_promedio_mxn || 0) * 100) /
        100
    }
  })
  return { rows: rowsConValor, count, page, limit }
}

export async function listMovimientos(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['almacen_id', 'producto_id', 'tipo', 'centro_costo_id'],
    allowedSorts: ['created_at', 'cantidad'],
    defaultSort: [['created_at', 'DESC']]
  })

  if (scope.vacio) return { rows: [], count: 0, page, limit }

  if (query.search) {
    const term = `%${escapeLike(query.search)}%`
    const encontrados = await Producto.findAll({
      where: { [Op.or]: [{ nombre: { [Op.like]: term } }, { sku: { [Op.like]: term } }] },
      attributes: ['id']
    })
    const ids = encontrados.map((p) => p.id)
    if (where.producto_id !== undefined) {
      where.producto_id = ids.includes(Number(where.producto_id)) ? where.producto_id : []
    } else {
      where.producto_id = ids
    }
    if (!ids.length && where.producto_id !== undefined && where.producto_id.length === 0) {
      return { rows: [], count: 0, page, limit }
    }
  }

  const { rows, count } = await MovimientoInventario.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: movimientoInclude(scope.ids)
  })
  return { rows, count, page, limit }
}

const assertProductoInventariable = (producto) => {
  if (!producto.activo || !producto.controla_inventario) {
    throw new ValidationError('El producto debe ser inventariable y estar activo')
  }
}

const resolverAlmacenProducto = async (data, userId, transaction) => {
  const almacen = await Almacen.findByPk(data.almacen_id, { transaction })
  if (!almacen) throw new NotFoundError('Almacén no encontrado', { id: data.almacen_id })
  if (!almacen.activo) throw new ValidationError('El almacén está inactivo')
  await assertEmpresaAsignada(almacen.empresa_id, userId)

  const producto = await Producto.findByPk(data.producto_id, {
    include: [
      {
        model: UnidadMedida,
        as: 'unidadMedida',
        attributes: ['permite_decimales', 'nombre']
      }
    ],
    transaction
  })
  if (!producto) throw new NotFoundError('Producto no encontrado', { id: data.producto_id })
  assertProductoInventariable(producto)
  assertCantidadPorUnidad(producto, data.cantidad)
  return { almacen, producto }
}

const validarCentroCosto = async (centroCostoId, empresaId, transaction) => {
  const centro = await CentroCosto.findOne({
    where: { id: centroCostoId, empresa_id: empresaId, activo: true },
    transaction
  })
  if (!centro) {
    throw new ValidationError(
      'El centro de costo no pertenece a la empresa del almacén o está inactivo'
    )
  }
  return centro
}

// Descuento compartido (ajuste negativo hoy; salida manual y surtido B mañana):
// lock de existencia, valida saldo, crea movimiento y decrementa en la misma tx.
export const descontarExistenciaEnTx = async (
  transaction,
  {
    almacen,
    producto,
    cantidad,
    tipo,
    usuarioId,
    comentario,
    centroCostoId = null,
    detalleId = null,
    etapa = null
  }
) => {
  const fila = await InventarioExistencia.findOne({
    where: { almacen_id: almacen.id, producto_id: producto.id },
    lock: transaction.LOCK.UPDATE,
    transaction
  })
  if (!fila || Number(fila.cantidad_existente) < cantidad) {
    throw new ConflictError('Existencia insuficiente')
  }
  const movimiento = await MovimientoInventario.create(
    {
      almacen_id: almacen.id,
      producto_id: producto.id,
      tipo,
      cantidad,
      costo_unitario_mxn: Number(fila.costo_promedio_mxn || 0),
      concepto_recepcion_id: null,
      solicitud_inventario_detalle_id: detalleId,
      etapa_solicitud: etapa,
      centro_costo_id: centroCostoId,
      comentario: comentario ?? null,
      usuario_id: usuarioId
    },
    { transaction }
  )
  fila.cantidad_existente = Math.round((Number(fila.cantidad_existente) - cantidad) * 100) / 100
  fila.updated_at = new Date()
  await fila.save({ transaction })
  return movimiento
}

export async function registrarAjuste(data, userId) {
  return sequelize.transaction(async (transaction) => {
    const { almacen, producto } = await resolverAlmacenProducto(data, userId, transaction)
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100
    const centroCostoId =
      data.centro_costo_id != null
        ? (await validarCentroCosto(data.centro_costo_id, almacen.empresa_id, transaction)).id
        : null

    let movimiento
    if (data.tipo === 'ajuste_positivo') {
      let costoMovimiento = data.costo_unitario_mxn ?? null
      if (costoMovimiento == null) {
        const existencia = await InventarioExistencia.findOne({
          where: { almacen_id: almacen.id, producto_id: producto.id },
          lock: transaction.LOCK.UPDATE,
          transaction
        })
        costoMovimiento =
          existencia?.costo_promedio_mxn != null ? Number(existencia.costo_promedio_mxn) : null
      }
      movimiento = await MovimientoInventario.create(
        {
          almacen_id: almacen.id,
          producto_id: producto.id,
          tipo: data.tipo,
          cantidad,
          costo_unitario_mxn: costoMovimiento,
          concepto_recepcion_id: null,
          centro_costo_id: centroCostoId,
          comentario: data.comentario ?? null,
          usuario_id: userId
        },
        { transaction }
      )
      await sumarExistencia(almacen.id, producto.id, cantidad, transaction, costoMovimiento)
    } else {
      movimiento = await descontarExistenciaEnTx(transaction, {
        almacen,
        producto,
        cantidad,
        tipo: data.tipo,
        usuarioId: userId,
        comentario: data.comentario ?? null,
        centroCostoId
      })
    }

    return MovimientoInventario.findByPk(movimiento.id, {
      include: movimientoInclude([almacen.empresa_id]),
      transaction
    })
  })
}

export async function registrarSalida(data, userId) {
  return sequelize.transaction(async (transaction) => {
    const { almacen, producto } = await resolverAlmacenProducto(data, userId, transaction)
    const centro = await validarCentroCosto(data.centro_costo_id, almacen.empresa_id, transaction)
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100

    const movimiento = await descontarExistenciaEnTx(transaction, {
      almacen,
      producto,
      cantidad,
      tipo: 'salida',
      usuarioId: userId,
      comentario: data.comentario ?? null,
      centroCostoId: centro.id
    })

    return MovimientoInventario.findByPk(movimiento.id, {
      include: movimientoInclude([almacen.empresa_id]),
      transaction
    })
  })
}

// Movimientos directos (sin solicitud): entrada manual, merma y traspaso inmediato
export async function registrarEntrada(data, userId) {
  return sequelize.transaction(async (transaction) => {
    const { almacen, producto } = await resolverAlmacenProducto(data, userId, transaction)
    assertProductoInventariable(producto)
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100
    const existencia = await InventarioExistencia.findOne({
      where: { almacen_id: almacen.id, producto_id: producto.id },
      lock: transaction.LOCK.UPDATE,
      transaction
    })
    const costoMovimiento =
      data.costo_unitario_mxn ??
      (existencia?.costo_promedio_mxn != null ? Number(existencia.costo_promedio_mxn) : null)
    const movimiento = await MovimientoInventario.create(
      {
        almacen_id: almacen.id,
        producto_id: producto.id,
        tipo: 'entrada',
        cantidad,
        costo_unitario_mxn: costoMovimiento,
        concepto_recepcion_id: null,
        centro_costo_id: null,
        comentario: data.comentario ?? null,
        usuario_id: userId
      },
      { transaction }
    )
    await sumarExistencia(
      almacen.id,
      producto.id,
      cantidad,
      transaction,
      costoMovimiento != null ? Number(costoMovimiento) : null
    )
    return MovimientoInventario.findByPk(movimiento.id, {
      include: movimientoInclude([almacen.empresa_id]),
      transaction
    })
  })
}

export async function registrarMerma(data, userId) {
  return sequelize.transaction(async (transaction) => {
    const { almacen, producto } = await resolverAlmacenProducto(data, userId, transaction)
    assertProductoInventariable(producto)
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100
    const movimiento = await descontarExistenciaEnTx(transaction, {
      almacen,
      producto,
      cantidad,
      tipo: 'merma',
      usuarioId: userId,
      comentario: data.comentario ?? null,
      centroCostoId: null
    })
    return MovimientoInventario.findByPk(movimiento.id, {
      include: movimientoInclude([almacen.empresa_id]),
      transaction
    })
  })
}

export async function registrarTraspasoDirecto(data, userId) {
  return sequelize.transaction(async (transaction) => {
    const { almacen: almacenOrigen, producto } = await resolverAlmacenProducto(
      { almacen_id: data.almacen_origen_id, producto_id: data.producto_id },
      userId,
      transaction
    )
    assertProductoInventariable(producto)
    assertCantidadPorUnidad(producto, data.cantidad)
    const almacenDestino = await Almacen.findByPk(data.almacen_destino_id, { transaction })
    if (!almacenDestino?.activo) {
      throw new ValidationError('El almacén destino no existe o está inactivo')
    }
    if (almacenDestino.id === almacenOrigen.id) {
      throw new ValidationError('El almacén destino debe ser distinto del origen')
    }
    await assertEmpresaAsignada(almacenDestino.empresa_id, userId, transaction)
    // Pre-lock ordenado de ambas existencias: traspasos inversos concurrentes
    // (A→B y B→A) adquieren los locks en el mismo orden y no se deadlockean
    const paresExistencia = [
      { almacen_id: almacenOrigen.id, producto_id: producto.id },
      { almacen_id: almacenDestino.id, producto_id: producto.id }
    ].sort((a, b) => a.almacen_id - b.almacen_id || a.producto_id - b.producto_id)
    for (const par of paresExistencia) {
      await InventarioExistencia.findOne({
        where: par,
        lock: transaction.LOCK.UPDATE,
        transaction
      })
    }
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100
    const salida = await descontarExistenciaEnTx(transaction, {
      almacen: almacenOrigen,
      producto,
      cantidad,
      tipo: 'salida',
      usuarioId: userId,
      comentario: data.comentario ?? null,
      centroCostoId: null
    })
    const entrada = await MovimientoInventario.create(
      {
        almacen_id: almacenDestino.id,
        producto_id: producto.id,
        tipo: 'entrada',
        cantidad,
        costo_unitario_mxn: salida.costo_unitario_mxn,
        concepto_recepcion_id: null,
        centro_costo_id: null,
        comentario: data.comentario ?? null,
        usuario_id: userId
      },
      { transaction }
    )
    await sumarExistencia(
      almacenDestino.id,
      producto.id,
      cantidad,
      transaction,
      salida.costo_unitario_mxn != null ? Number(salida.costo_unitario_mxn) : null
    )
    return {
      salida: salida.toJSON(),
      entrada: entrada.toJSON(),
      almacen_destino_id: almacenDestino.id
    }
  })
}

// Lote multi-producto (sin solicitud): todos los renglones en una sola transacción
async function registrarMovimientoDirectoLoteTx(data, userId) {
  const productoIds = data.detalles.map((d) => d.producto_id)
  if (new Set(productoIds).size !== productoIds.length) {
    throw new ValidationError('No se puede repetir un producto en el movimiento')
  }
  return sequelize.transaction(async (transaction) => {
    const almacenOrigen = await Almacen.findByPk(data.almacen_origen_id, { transaction })
    if (!almacenOrigen) {
      throw new NotFoundError('Almacén no encontrado', { id: data.almacen_origen_id })
    }
    if (!almacenOrigen.activo) throw new ValidationError('El almacén está inactivo')
    await assertEmpresaAsignada(almacenOrigen.empresa_id, userId)

    let almacenDestino = null
    if (data.tipo === 'traspaso') {
      almacenDestino = await Almacen.findByPk(data.almacen_destino_id, { transaction })
      if (!almacenDestino?.activo) {
        throw new ValidationError('El almacén destino no existe o está inactivo')
      }
      if (almacenDestino.id === almacenOrigen.id) {
        throw new ValidationError('El almacén destino debe ser distinto del origen')
      }
      await assertEmpresaAsignada(almacenDestino.empresa_id, userId, transaction)
    }
    const centro =
      data.tipo === 'salida'
        ? await validarCentroCosto(data.centro_costo_id, almacenOrigen.empresa_id, transaction)
        : null

    const productos = await Producto.findAll({
      where: { id: productoIds },
      include: [
        {
          model: UnidadMedida,
          as: 'unidadMedida',
          attributes: ['permite_decimales', 'nombre']
        }
      ],
      transaction
    })
    const productoPorId = new Map(productos.map((p) => [p.id, p]))
    for (const detalle of data.detalles) {
      const producto = productoPorId.get(detalle.producto_id)
      if (!producto) {
        throw new NotFoundError('Producto no encontrado', { id: detalle.producto_id })
      }
      assertProductoInventariable(producto)
      assertCantidadPorUnidad(producto, detalle.cantidad)
    }

    const movimientoIds = []
    // Orden de locks determinista por (almacen_id, producto_id): mismo almacén en todo el lote
    // (origen y, en traspaso, destino en ese orden) y producto ascendente.
    const detallesOrdenados = [...data.detalles].sort(
      (a, b) => Number(a.producto_id) - Number(b.producto_id)
    )
    for (const detalle of detallesOrdenados) {
      const producto = productoPorId.get(detalle.producto_id)
      const cantidad = Math.round(Number(detalle.cantidad) * 100) / 100
      const costoD = detalle.costo_unitario_mxn != null ? Number(detalle.costo_unitario_mxn) : null
      let movimiento

      if (data.tipo === 'entrada') {
        const existencia = await InventarioExistencia.findOne({
          where: { almacen_id: almacenOrigen.id, producto_id: producto.id },
          lock: transaction.LOCK.UPDATE,
          transaction
        })
        const costoMovimiento =
          costoD ??
          (existencia?.costo_promedio_mxn != null ? Number(existencia.costo_promedio_mxn) : null)
        movimiento = await MovimientoInventario.create(
          {
            almacen_id: almacenOrigen.id,
            producto_id: producto.id,
            tipo: 'entrada',
            cantidad,
            costo_unitario_mxn: costoMovimiento,
            comentario: data.comentario ?? null,
            usuario_id: userId
          },
          { transaction }
        )
        await sumarExistencia(almacenOrigen.id, producto.id, cantidad, transaction, costoMovimiento)
      } else if (data.tipo === 'salida') {
        movimiento = await descontarExistenciaEnTx(transaction, {
          almacen: almacenOrigen,
          producto,
          cantidad,
          tipo: 'salida',
          usuarioId: userId,
          comentario: data.comentario ?? null,
          centroCostoId: centro.id
        })
      } else if (data.tipo === 'merma') {
        movimiento = await descontarExistenciaEnTx(transaction, {
          almacen: almacenOrigen,
          producto,
          cantidad,
          tipo: 'merma',
          usuarioId: userId,
          comentario: data.comentario ?? null,
          centroCostoId: null
        })
      } else if (data.tipo === 'ajuste_positivo') {
        let costoMovimiento = costoD
        if (costoMovimiento == null) {
          const existencia = await InventarioExistencia.findOne({
            where: { almacen_id: almacenOrigen.id, producto_id: producto.id },
            lock: transaction.LOCK.UPDATE,
            transaction
          })
          costoMovimiento =
            existencia?.costo_promedio_mxn != null ? Number(existencia.costo_promedio_mxn) : null
        }
        movimiento = await MovimientoInventario.create(
          {
            almacen_id: almacenOrigen.id,
            producto_id: producto.id,
            tipo: 'ajuste_positivo',
            cantidad,
            costo_unitario_mxn: costoMovimiento,
            comentario: data.comentario ?? null,
            usuario_id: userId
          },
          { transaction }
        )
        await sumarExistencia(almacenOrigen.id, producto.id, cantidad, transaction, costoMovimiento)
      } else if (data.tipo === 'ajuste_negativo') {
        movimiento = await descontarExistenciaEnTx(transaction, {
          almacen: almacenOrigen,
          producto,
          cantidad,
          tipo: 'ajuste_negativo',
          usuarioId: userId,
          comentario: data.comentario ?? null,
          centroCostoId: null
        })
      } else {
        // traspaso: salida en origen + entrada en destino al costo de la salida
        const salida = await descontarExistenciaEnTx(transaction, {
          almacen: almacenOrigen,
          producto,
          cantidad,
          tipo: 'salida',
          usuarioId: userId,
          comentario: data.comentario ?? null,
          centroCostoId: null
        })
        movimiento = await MovimientoInventario.create(
          {
            almacen_id: almacenDestino.id,
            producto_id: producto.id,
            tipo: 'entrada',
            cantidad,
            costo_unitario_mxn: salida.costo_unitario_mxn,
            comentario: data.comentario ?? null,
            usuario_id: userId
          },
          { transaction }
        )
        await sumarExistencia(
          almacenDestino.id,
          producto.id,
          cantidad,
          transaction,
          salida.costo_unitario_mxn != null ? Number(salida.costo_unitario_mxn) : null
        )
        movimientoIds.push(salida.id)
      }
      movimientoIds.push(movimiento.id)
    }

    return {
      tipo: data.tipo,
      cantidad_detalles: data.detalles.length,
      movimiento_ids: movimientoIds
    }
  })
}

// El lote lockea origen→destino por producto: contra un traspaso directo inverso
// puede deadlockear. Se reintenta la tx completa ante deadlock (1213).
export async function registrarMovimientoDirectoLote(data, userId) {
  for (let intento = 0; intento < 3; intento += 1) {
    try {
      return await registrarMovimientoDirectoLoteTx(data, userId)
    } catch (error) {
      const esDeadlock =
        error?.parent?.code === 'ER_LOCK_DEADLOCK' ||
        error?.parent?.errno === 1213 ||
        /deadlock/i.test(error?.parent?.sqlMessage || error?.message || '')
      if (!esDeadlock || intento === 2) throw error
    }
  }
}
