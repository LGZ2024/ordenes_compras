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

const almacenInclude = (empresaIds) => ({
  model: Almacen,
  as: 'almacen',
  required: true,
  attributes: ['id', 'codigo', 'nombre', 'empresa_id'],
  where: { empresa_id: empresaIds },
  include: [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]
})

const productoInclude = {
  model: Producto,
  as: 'producto',
  attributes: ['id', 'sku', 'nombre', 'unidad_medida_id'],
  include: [{ model: UnidadMedida, as: 'unidadMedida', attributes: ['id', 'codigo', 'nombre'] }]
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
    const term = `%${query.search}%`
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

  const { rows, count } = await MovimientoInventario.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: movimientoInclude(scope.ids)
  })
  return { rows, count, page, limit }
}

const resolverAlmacenProducto = async (data, userId, transaction) => {
  const almacen = await Almacen.findByPk(data.almacen_id, { transaction })
  if (!almacen) throw new NotFoundError('Almacén no encontrado', { id: data.almacen_id })
  if (!almacen.activo) throw new ValidationError('El almacén está inactivo')
  await assertEmpresaAsignada(almacen.empresa_id, userId)

  const producto = await Producto.findByPk(data.producto_id, { transaction })
  if (!producto) throw new NotFoundError('Producto no encontrado', { id: data.producto_id })
  if (Number(producto.empresa_id) !== Number(almacen.empresa_id)) {
    throw new ValidationError('El producto no pertenece a la empresa del almacén')
  }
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
      movimiento = await MovimientoInventario.create(
        {
          almacen_id: almacen.id,
          producto_id: producto.id,
          tipo: data.tipo,
          cantidad,
          costo_unitario_mxn: data.costo_unitario_mxn ?? null,
          concepto_recepcion_id: null,
          centro_costo_id: centroCostoId,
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
        data.costo_unitario_mxn ?? null
      )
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
