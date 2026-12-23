import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { SolicitudInventario } from '../../../models/solicitudes_inventario.js'
import { SolicitudInventarioDetalle } from '../../../models/solicitudes_inventario_detalle.js'
import { Almacen } from '../../../models/almacenes.js'
import { Producto } from '../../../models/productos.js'
import { CentroCosto } from '../../../models/centros_costos.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { Usuario } from '../../../models/usuarios.js'
import { MovimientoInventario } from '../../../models/movimientos_inventario.js'
import { InventarioExistencia } from '../../../models/inventario_existencias.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import {
  assertEmpresaAsignada,
  empresaIdsDeUsuario,
  empresaScope
} from '../../../shared/utils/empresaAccess.js'
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError
} from '../../../shared/utils/CustomError.js'
import { descontarExistenciaEnTx } from './inventario.service.js'
import { sumarExistencia } from './existencias.service.js'
import { assertCantidadPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'

const escapeLike = (value) =>
  String(value ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll('%', '\\%')
    .replaceAll('_', '\\_')

const usuarioAttrs = ['id', 'usuario', 'nombre_completo']
const headerInclude = [
  { model: Almacen, as: 'almacenOrigen', attributes: ['id', 'codigo', 'nombre', 'empresa_id'] },
  { model: Almacen, as: 'almacenDestino', attributes: ['id', 'codigo', 'nombre', 'empresa_id'] },
  { model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] },
  { model: Usuario, as: 'solicitante', attributes: usuarioAttrs },
  { model: Usuario, as: 'decididoPor', attributes: usuarioAttrs },
  { model: Usuario, as: 'despachadoPor', attributes: usuarioAttrs },
  { model: Usuario, as: 'recibidoPor', attributes: usuarioAttrs }
]

const detailInclude = [
  ...headerInclude,
  {
    model: SolicitudInventarioDetalle,
    as: 'detalles',
    include: [
      {
        model: Producto,
        as: 'producto',
        attributes: ['id', 'sku', 'nombre', 'unidad_medida_id', 'controla_inventario'],
        include: [
          {
            model: UnidadMedida,
            as: 'unidadMedida',
            attributes: ['id', 'codigo', 'nombre', 'permite_decimales']
          }
        ]
      },
      {
        model: MovimientoInventario,
        as: 'movimientos',
        attributes: [
          'id',
          'tipo',
          'etapa_solicitud',
          'cantidad',
          'costo_unitario_mxn',
          'centro_costo_id',
          'created_at'
        ]
      }
    ]
  }
]

const writeHistorial = (solicitudId, anterior, nuevo, userId, comentario, transaction) =>
  HistorialEstado.create(
    {
      entidad: 'solicitud_inventario',
      entidad_id: solicitudId,
      estado_anterior: anterior,
      estado_nuevo: nuevo,
      usuario_id: userId,
      comentario: comentario ?? null
    },
    { transaction }
  )

const loadHistorial = async (solicitudId, transaction) =>
  HistorialEstado.findAll({
    where: { entidad: 'solicitud_inventario', entidad_id: solicitudId },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })

const nextFolio = async (empresaId, transaction) => {
  const year = new Date().getFullYear()
  const [rows] = await sequelize.query(
    'SELECT folio FROM solicitudes_inventario WHERE empresa_id = :empresaId AND folio LIKE :pat',
    { replacements: { empresaId, pat: `INV-${year}-%` }, transaction }
  )
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2])
    return Number.isInteger(n) && n > acc ? n : acc
  }, 0)
  return `INV-${year}-${String(max + 1).padStart(4, '0')}`
}

const buscarAlmacenEmpresa = async (id, empresaId, etiqueta, transaction) => {
  const almacen = await Almacen.findOne({
    where: { id, empresa_id: empresaId, activo: true },
    transaction
  })
  if (!almacen) {
    throw new ValidationError(`El ${etiqueta} no pertenece a la empresa o está inactivo`)
  }
  return almacen
}

// Almacén activo de cualquier empresa (destino de traspaso inter-empresa)
const buscarAlmacenActivo = async (id, etiqueta, transaction) => {
  const almacen = await Almacen.findOne({ where: { id, activo: true }, transaction })
  if (!almacen) {
    throw new ValidationError(`El ${etiqueta} no existe o está inactivo`)
  }
  return almacen
}

const buscarCentroEmpresa = async (id, empresaId, transaction) => {
  const centro = await CentroCosto.findOne({
    where: { id, empresa_id: empresaId, activo: true },
    transaction
  })
  if (!centro) {
    throw new ValidationError('El centro de costo no pertenece a la empresa o está inactivo')
  }
  return centro
}

export async function getSolicitudInventario(id, userId, transaction) {
  const solicitud = await SolicitudInventario.findByPk(id, {
    include: detailInclude,
    transaction
  })
  if (!solicitud) throw new NotFoundError('Solicitud de inventario no encontrada', { id })
  await assertAccesoSolicitud(solicitud, userId, transaction)
  const historial = await loadHistorial(id, transaction)
  return { ...solicitud.toJSON(), historial }
}

export async function listSolicitudesInventario(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado', 'tipo', 'almacen_origen_id', 'almacen_destino_id'],
    allowedSorts: ['id', 'created_at', 'folio'],
    defaultSort: [['id', 'DESC']]
  })
  if (scope.vacio) return { rows: [], count: 0, page, limit }
  // Acceso por origen o destino (traspaso inter-empresa lo operan ambas partes);
  // la empresa destino se deriva del almacén destino (no hay columna propia)
  const almacenesDestino = await Almacen.findAll({
    where: { empresa_id: scope.ids },
    attributes: ['id']
  })
  const orScope = { [Op.or]: [{ empresa_id: scope.ids }] }
  if (almacenesDestino.length) {
    orScope[Op.or].push({ almacen_destino_id: almacenesDestino.map((a) => a.id) })
  }
  where[Op.and] = where[Op.and]
    ? [...(Array.isArray(where[Op.and]) ? where[Op.and] : [where[Op.and]]), orScope]
    : [orScope]
  if (query.search) where.folio = { [Op.like]: `%${escapeLike(query.search)}%` }

  const { rows, count } = await SolicitudInventario.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: headerInclude
  })
  return { rows, count, page, limit }
}

export async function createSolicitudInventario(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await sequelize.transaction(async (transaction) => {
        const almacenOrigen = await buscarAlmacenEmpresa(
          data.almacen_origen_id,
          data.empresa_id,
          'almacén origen',
          transaction
        )

        let almacenDestino = null
        let centroCosto = null
        if (data.tipo === 'consumo_interno') {
          if (data.almacen_destino_id != null) {
            throw new ValidationError('El consumo interno no lleva almacén destino')
          }
          if (data.centro_costo_id == null) {
            throw new ValidationError('El consumo interno requiere un centro de costo')
          }
          centroCosto = await buscarCentroEmpresa(
            data.centro_costo_id,
            data.empresa_id,
            transaction
          )
        } else if (data.tipo === 'traspaso') {
          if (data.centro_costo_id != null) {
            throw new ValidationError('El traspaso no lleva centro de costo')
          }
          if (data.almacen_destino_id == null) {
            throw new ValidationError('El traspaso requiere un almacén destino')
          }
          // El destino puede ser de cualquier empresa (traspaso inter-empresa)
          almacenDestino = await buscarAlmacenActivo(
            data.almacen_destino_id,
            'almacén destino',
            transaction
          )
          if (almacenDestino.id === almacenOrigen.id) {
            throw new ValidationError('El almacén destino debe ser distinto del origen')
          }
        } else {
          const etiqueta = data.tipo === 'ajuste' ? 'El ajuste' : 'La merma'
          if (data.almacen_destino_id != null) {
            throw new ValidationError(`${etiqueta} no lleva almacén destino`)
          }
          if (data.centro_costo_id != null) {
            throw new ValidationError(`${etiqueta} no lleva centro de costo`)
          }
        }

        const productoIds = data.detalles.map((d) => d.producto_id)
        if (new Set(productoIds).size !== productoIds.length) {
          throw new ValidationError('No se puede repetir un producto en la solicitud')
        }
        const productos = await Producto.findAll({
          where: {
            id: productoIds,
            activo: true,
            controla_inventario: true
          },
          attributes: ['id', 'nombre'],
          include: [
            {
              model: UnidadMedida,
              as: 'unidadMedida',
              attributes: ['permite_decimales', 'nombre']
            }
          ],
          transaction
        })
        if (productos.length !== productoIds.length) {
          throw new ValidationError('Todo producto debe ser inventariable y activo')
        }
        const productoPorId = new Map(productos.map((p) => [p.id, p]))
        for (const detalle of data.detalles) {
          assertCantidadPorUnidad(
            productoPorId.get(detalle.producto_id),
            detalle.cantidad_solicitada
          )
        }

        const folio = await nextFolio(data.empresa_id, transaction)
        const solicitud = await SolicitudInventario.create(
          {
            folio,
            empresa_id: data.empresa_id,
            tipo: data.tipo,
            almacen_origen_id: almacenOrigen.id,
            almacen_destino_id: almacenDestino?.id ?? null,
            centro_costo_id: centroCosto?.id ?? null,
            solicitante_id: userId,
            fecha_solicitud: data.fecha_solicitud ?? undefined,
            estado: 'pendiente_aprobacion',
            comentario: data.comentario ?? null,
            created_by: userId
          },
          { transaction }
        )
        await SolicitudInventarioDetalle.bulkCreate(
          data.detalles.map((d) => ({
            solicitud_id: solicitud.id,
            producto_id: d.producto_id,
            cantidad_solicitada: d.cantidad_solicitada,
            descripcion: d.descripcion ?? null
          })),
          { transaction }
        )
        await writeHistorial(
          solicitud.id,
          null,
          'pendiente_aprobacion',
          userId,
          'Solicitud creada',
          transaction
        )
        return getSolicitudInventario(solicitud.id, userId, transaction)
      })
    } catch (error) {
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt < 4) continue
      throw toConflict(error, 'No se pudo generar el folio, intente de nuevo')
    }
  }
  throw new ConflictError('No se pudo generar el folio, intente de nuevo')
}

const cargarConLock = async (id, userId, transaction) => {
  const solicitud = await SolicitudInventario.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  if (!solicitud) throw new NotFoundError('Solicitud de inventario no encontrada', { id })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)
  return solicitud
}

// Acceso a la solicitud: asignado a la empresa origen o a la destino
// (en un traspaso inter-empresa ambas partes operan la misma solicitud)
const assertAccesoSolicitud = async (solicitud, userId, transaction) => {
  const ids = await empresaIdsDeUsuario(userId, transaction)
  if (ids.includes(Number(solicitud.empresa_id))) return
  if (solicitud.almacen_destino_id) {
    const destino = await Almacen.findByPk(solicitud.almacen_destino_id, {
      attributes: ['empresa_id'],
      transaction
    })
    if (destino && ids.includes(Number(destino.empresa_id))) return
  }
  throw new ForbiddenError('Empresa no asignada')
}

const revalidarReferencias = async (solicitud, transaction) => {
  const origen = await Almacen.findByPk(solicitud.almacen_origen_id, { transaction })
  if (!origen?.activo) throw new ValidationError('El almacén origen está inactivo')
  if (origen.empresa_id !== solicitud.empresa_id) {
    throw new ValidationError('El almacén origen no pertenece a la empresa de la solicitud')
  }
  if (solicitud.tipo === 'traspaso') {
    // El destino puede ser de otra empresa (traspaso inter-empresa): solo se exige activo.
    const destino = await Almacen.findByPk(solicitud.almacen_destino_id, { transaction })
    if (!destino?.activo) throw new ValidationError('El almacén destino está inactivo')
  }
  if (solicitud.tipo === 'consumo_interno') {
    const centro = await CentroCosto.findByPk(solicitud.centro_costo_id, { transaction })
    if (!centro?.activo) throw new ValidationError('El centro de costo está inactivo')
    if (centro.empresa_id !== solicitud.empresa_id) {
      throw new ValidationError('El centro de costo no pertenece a la empresa de la solicitud')
    }
  }
  const detalles = await SolicitudInventarioDetalle.findAll({
    where: { solicitud_id: solicitud.id },
    attributes: ['producto_id'],
    transaction
  })
  const productos = await cargarProductos(detalles, transaction)
  for (const detalle of detalles) {
    const producto = productos.get(detalle.producto_id)
    if (!producto?.activo || !producto.controla_inventario) {
      throw new ValidationError(
        'Un producto de la solicitud ya no es inventariable o está inactivo'
      )
    }
  }
}

const decidir = (id, userId, nuevoEstado, motivo) =>
  sequelize.transaction(async (transaction) => {
    const solicitud = await cargarConLock(id, userId, transaction)
    if (solicitud.estado !== 'pendiente_aprobacion') {
      throw new ConflictError('La solicitud ya fue decidida')
    }
    if (nuevoEstado === 'aprobada') {
      await revalidarReferencias(solicitud, transaction)
    }
    const anterior = solicitud.estado
    solicitud.estado = nuevoEstado
    solicitud.decidido_por = userId
    solicitud.fecha_decision = new Date()
    if (motivo) solicitud.motivo_rechazo = motivo
    solicitud.updated_by = userId
    solicitud.updated_at = new Date()
    await solicitud.save({ transaction })
    await writeHistorial(solicitud.id, anterior, nuevoEstado, userId, motivo, transaction)
    return getSolicitudInventario(solicitud.id, userId, transaction)
  })

export const aprobarSolicitudInventario = (id, userId) => decidir(id, userId, 'aprobada', null)
export const rechazarSolicitudInventario = (id, motivo, userId) =>
  decidir(id, userId, 'rechazada', motivo)

const mapaCantidades = (detalles, body) => {
  const pedido = new Map()
  for (const item of body) {
    if (pedido.has(item.detalle_id)) {
      throw new ValidationError('No se puede repetir un detalle')
    }
    pedido.set(item.detalle_id, Number(item.cantidad))
  }
  const ids = new Set(detalles.map((d) => d.id))
  for (const detalleId of pedido.keys()) {
    if (!ids.has(detalleId)) {
      throw new ValidationError('El detalle no pertenece a la solicitud')
    }
  }
  return pedido
}

const cargarDetalles = async (solicitudId, transaction) =>
  SolicitudInventarioDetalle.findAll({
    where: { solicitud_id: solicitudId },
    order: [['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE
  })

const cargarProductos = async (detalles, transaction) => {
  const productos = await Producto.findAll({
    where: { id: detalles.map((d) => d.producto_id) },
    include: [
      {
        model: UnidadMedida,
        as: 'unidadMedida',
        attributes: ['permite_decimales', 'nombre']
      }
    ],
    transaction
  })
  return new Map(productos.map((p) => [p.id, p]))
}

export async function despacharSolicitudInventario(id, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const solicitud = await cargarConLock(id, userId, transaction)
    if (solicitud.estado !== 'aprobada') {
      throw new ConflictError('Solo se puede despachar una solicitud aprobada')
    }
    const detalles = await cargarDetalles(solicitud.id, transaction)
    const pedido = mapaCantidades(detalles, body)
    // Detalle omitido ≠ cantidad 0: en ajuste, omitido se salta por completo
    // (solo un 0 explícito significa existencia deseada 0). En otros tipos,
    // omitido no surte nada, igual que un 0 explícito.
    const lineas = detalles
      .filter((detalle) => pedido.has(detalle.id))
      .map((detalle) => ({ detalle, cantidad: pedido.get(detalle.id) }))
    for (const { detalle, cantidad } of lineas) {
      if (!(cantidad >= 0)) {
        throw new ValidationError('La cantidad despachada no puede ser negativa')
      }
      if (cantidad > Number(detalle.cantidad_solicitada)) {
        throw new ValidationError('La cantidad despachada excede la cantidad solicitada')
      }
    }
    if (solicitud.tipo !== 'ajuste' && !lineas.some((l) => l.cantidad > 0)) {
      throw new ValidationError('Debe despachar al menos un detalle')
    }

    await revalidarReferencias(solicitud, transaction)
    // Despachar es acción del origen (ya validado en cargarConLock); el ingreso
    // al destino lo autoriza quien recibe (assert en recibirSolicitudInventario)
    const almacenOrigen = await Almacen.findByPk(solicitud.almacen_origen_id, { transaction })
    const productos = await cargarProductos(detalles, transaction)

    lineas.sort((a, b) => a.detalle.producto_id - b.detalle.producto_id)
    for (const { detalle, cantidad } of lineas) {
      const producto = productos.get(detalle.producto_id)
      assertCantidadPorUnidad(producto, cantidad)
      if (solicitud.tipo === 'ajuste') {
        // Conteo físico: cantidad indicada = existencia deseada; delta contra existencia actual
        const existencia = await InventarioExistencia.findOne({
          where: { almacen_id: almacenOrigen.id, producto_id: detalle.producto_id },
          transaction,
          lock: transaction.LOCK.UPDATE
        })
        const actual = existencia ? Number(existencia.cantidad_existente) : 0
        const delta = Number((cantidad - actual).toFixed(4))
        if (delta > 0) {
          await MovimientoInventario.create(
            {
              almacen_id: almacenOrigen.id,
              producto_id: detalle.producto_id,
              tipo: 'ajuste_positivo',
              cantidad: delta,
              costo_unitario_mxn: existencia?.costo_promedio_mxn ?? null,
              solicitud_inventario_detalle_id: detalle.id,
              etapa_solicitud: 'surtido',
              centro_costo_id: null,
              usuario_id: userId,
              comentario: null
            },
            { transaction }
          )
          await sumarExistencia(
            almacenOrigen.id,
            detalle.producto_id,
            delta,
            transaction,
            existencia?.costo_promedio_mxn != null ? Number(existencia.costo_promedio_mxn) : null
          )
        } else if (delta < 0) {
          await descontarExistenciaEnTx(transaction, {
            almacen: almacenOrigen,
            producto,
            cantidad: -delta,
            tipo: 'ajuste_negativo',
            usuarioId: userId,
            comentario: null,
            centroCostoId: null,
            detalleId: detalle.id,
            etapa: 'surtido'
          })
        }
        continue
      }
      if (cantidad <= 0) continue
      await descontarExistenciaEnTx(transaction, {
        almacen: almacenOrigen,
        producto,
        cantidad,
        tipo: solicitud.tipo === 'merma' ? 'merma' : 'salida',
        usuarioId: userId,
        comentario: null,
        centroCostoId: solicitud.tipo === 'consumo_interno' ? solicitud.centro_costo_id : null,
        detalleId: detalle.id,
        etapa: 'surtido'
      })
    }

    const anterior = solicitud.estado
    solicitud.estado =
      solicitud.tipo === 'traspaso'
        ? 'en_transito'
        : solicitud.tipo === 'ajuste'
          ? // Ajuste: completada solo si se procesaron TODOS los detalles (un
            // omitido nunca se contó); la cantidad es existencia deseada.
            lineas.length === detalles.length
            ? 'completada'
            : 'completada_parcial'
          : detalles.every(
                (detalle) => (pedido.get(detalle.id) ?? 0) === Number(detalle.cantidad_solicitada)
              )
            ? 'completada'
            : 'completada_parcial'
    solicitud.despachado_por = userId
    solicitud.fecha_despacho = new Date()
    solicitud.updated_by = userId
    solicitud.updated_at = new Date()
    await solicitud.save({ transaction })
    await writeHistorial(
      solicitud.id,
      anterior,
      solicitud.estado,
      userId,
      'Despacho registrado',
      transaction
    )
    return getSolicitudInventario(solicitud.id, userId, transaction)
  })
}

export async function recibirSolicitudInventario(id, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const solicitud = await SolicitudInventario.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!solicitud) throw new NotFoundError('Solicitud de inventario no encontrada', { id })
    await assertAccesoSolicitud(solicitud, userId, transaction)
    if (solicitud.tipo !== 'traspaso' || solicitud.estado !== 'en_transito') {
      throw new ConflictError('Solo se puede recibir un traspaso en tránsito')
    }
    const detalles = await cargarDetalles(solicitud.id, transaction)
    const pedido = mapaCantidades(detalles, body)

    const surtidos = await MovimientoInventario.findAll({
      where: {
        solicitud_inventario_detalle_id: detalles.map((d) => d.id),
        etapa_solicitud: 'surtido'
      },
      transaction
    })
    const surtidoPorDetalle = new Map(surtidos.map((m) => [m.solicitud_inventario_detalle_id, m]))

    const lineas = detalles.map((detalle) => {
      const surtido = surtidoPorDetalle.get(detalle.id)
      const cantidadSurtida = surtido ? Number(surtido.cantidad) : 0
      return {
        detalle,
        surtido,
        cantidadSurtida,
        cantidad: pedido.has(detalle.id) ? pedido.get(detalle.id) : 0
      }
    })
    for (const { detalle, cantidadSurtida } of lineas) {
      if (cantidadSurtida > 0 && !pedido.has(detalle.id)) {
        throw new ValidationError(
          'Debes especificar la cantidad recibida para cada detalle despachado'
        )
      }
    }
    lineas.sort((a, b) => a.detalle.producto_id - b.detalle.producto_id)
    const productosRecibir = await cargarProductos(detalles, transaction)
    for (const { detalle, cantidad, cantidadSurtida } of lineas) {
      assertCantidadPorUnidad(productosRecibir.get(detalle.producto_id), cantidad)
      if (!(cantidad >= 0)) {
        throw new ValidationError('La cantidad recibida no puede ser negativa')
      }
      if (cantidad > cantidadSurtida) {
        throw new ValidationError('La cantidad recibida excede la despachada')
      }
    }
    if (!lineas.some((l) => l.cantidad > 0)) {
      throw new ValidationError('Debe recibir al menos un detalle')
    }

    // Al recibir solo se revalida el destino: origen/productos ya descontaron
    // el surtido y desactivarlos a mitad del tránsito no debe bloquear la recepción
    const almacenDestino = await Almacen.findByPk(solicitud.almacen_destino_id, { transaction })
    if (!almacenDestino?.activo) {
      throw new ValidationError('El almacén destino está inactivo')
    }
    await assertEmpresaAsignada(almacenDestino.empresa_id, userId, transaction)
    for (const { detalle, surtido, cantidad } of lineas) {
      if (cantidad <= 0) continue
      await MovimientoInventario.create(
        {
          almacen_id: almacenDestino.id,
          producto_id: detalle.producto_id,
          tipo: 'entrada',
          cantidad,
          costo_unitario_mxn: surtido?.costo_unitario_mxn ?? null,
          solicitud_inventario_detalle_id: detalle.id,
          etapa_solicitud: 'recepcion_traspaso',
          centro_costo_id: null,
          usuario_id: userId,
          comentario: null
        },
        { transaction }
      )
      await sumarExistencia(
        almacenDestino.id,
        detalle.producto_id,
        cantidad,
        transaction,
        surtido?.costo_unitario_mxn != null ? Number(surtido.costo_unitario_mxn) : null
      )
    }

    const anterior = solicitud.estado
    solicitud.estado = lineas.every((l) => l.cantidad === l.cantidadSurtida)
      ? 'completada'
      : 'completada_parcial'
    solicitud.recibido_por = userId
    solicitud.fecha_recepcion = new Date()
    solicitud.updated_by = userId
    solicitud.updated_at = new Date()
    await solicitud.save({ transaction })
    await writeHistorial(
      solicitud.id,
      anterior,
      solicitud.estado,
      userId,
      'Recepción registrada',
      transaction
    )
    return getSolicitudInventario(solicitud.id, userId, transaction)
  })
}

export async function cancelarSolicitudInventario(id, motivo, userId) {
  return sequelize.transaction(async (transaction) => {
    const solicitud = await cargarConLock(id, userId, transaction)
    if (!['pendiente_aprobacion', 'aprobada', 'en_transito'].includes(solicitud.estado)) {
      throw new ConflictError(
        'Solo se puede cancelar una solicitud pendiente, aprobada o en tránsito'
      )
    }
    const detalles = await SolicitudInventarioDetalle.findAll({
      where: { solicitud_id: solicitud.id },
      attributes: ['id'],
      transaction
    })
    const conMovimientos = detalles.length
      ? await MovimientoInventario.count({
          where: { solicitud_inventario_detalle_id: detalles.map((d) => d.id) },
          transaction
        })
      : 0
    if (solicitud.estado !== 'en_transito' && conMovimientos > 0) {
      throw new ConflictError('La solicitud ya tiene movimientos; no se puede cancelar')
    }
    if (solicitud.estado === 'en_transito') {
      // Reverso del surtido: reingresa a origen lo despachado y aún no recibido
      const detalleIds = detalles.map((d) => d.id)
      const surtidos = detalleIds.length
        ? await MovimientoInventario.findAll({
            where: { solicitud_inventario_detalle_id: detalleIds, etapa_solicitud: 'surtido' },
            transaction
          })
        : []
      const recepciones = detalleIds.length
        ? await MovimientoInventario.findAll({
            where: {
              solicitud_inventario_detalle_id: detalleIds,
              etapa_solicitud: 'recepcion_traspaso'
            },
            transaction
          })
        : []
      const recibidoPorDetalle = new Map()
      for (const m of recepciones) {
        recibidoPorDetalle.set(
          m.solicitud_inventario_detalle_id,
          (recibidoPorDetalle.get(m.solicitud_inventario_detalle_id) || 0) + Number(m.cantidad || 0)
        )
      }
      for (const mov of surtidos) {
        const pendiente =
          Number(mov.cantidad || 0) -
          (recibidoPorDetalle.get(mov.solicitud_inventario_detalle_id) || 0)
        if (pendiente <= 0) continue
        await MovimientoInventario.create(
          {
            almacen_id: solicitud.almacen_origen_id,
            producto_id: mov.producto_id,
            tipo: 'entrada',
            cantidad: pendiente,
            costo_unitario_mxn: mov.costo_unitario_mxn,
            solicitud_inventario_detalle_id: mov.solicitud_inventario_detalle_id,
            // etapa null: el unique (detalle, etapa) ya lo ocupa el surtido original
            etapa_solicitud: null,
            centro_costo_id: null,
            usuario_id: userId,
            comentario: 'Reverso por cancelación de traspaso en tránsito'
          },
          { transaction }
        )
        await sumarExistencia(
          solicitud.almacen_origen_id,
          mov.producto_id,
          pendiente,
          transaction,
          mov.costo_unitario_mxn != null ? Number(mov.costo_unitario_mxn) : null
        )
      }
    }
    const anterior = solicitud.estado
    solicitud.estado = 'cancelada'
    solicitud.motivo_cancelacion = motivo
    solicitud.updated_by = userId
    solicitud.updated_at = new Date()
    await solicitud.save({ transaction })
    await writeHistorial(solicitud.id, anterior, 'cancelada', userId, motivo, transaction)
    return getSolicitudInventario(solicitud.id, userId, transaction)
  })
}
