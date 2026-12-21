import sequelize from '../../../db/db.js'
import { PresupuestoCentroCosto } from '../../../models/presupuestos_centro_costo.js'
import { MovimientoPresupuesto } from '../../../models/movimientos_presupuesto.js'
import { CentroCosto } from '../../../models/centros_costos.js'
import { Empresa } from '../../../models/empresas.js'
import { Usuario } from '../../../models/usuarios.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const presuInclude = [
  { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
  { model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] }
]

const withDisponible = (presu) => {
  const data = presu.toJSON ? presu.toJSON() : presu
  const disponible =
    Number(data.monto_asignado) -
    Number(data.monto_reservado) -
    Number(data.monto_comprometido) -
    Number(data.monto_real)
  return { ...data, disponible }
}

export async function listPresupuestos(query, userId) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['anio', 'activo'],
    allowedSorts: ['id', 'anio', 'mes'],
    defaultSort: [
      ['anio', 'DESC'],
      ['mes', 'DESC'],
      ['id', 'DESC']
    ]
  })

  const scope = await empresaScope(userId, query.empresa_id)
  if (scope.vacio) return { rows: [], count: 0, page, limit }
  where.empresa_id = scope.ids

  const { rows, count } = await PresupuestoCentroCosto.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: presuInclude
  })
  return { rows: rows.map(withDisponible), count, page, limit }
}

export async function getPresupuesto(id, userId) {
  const presu = await PresupuestoCentroCosto.findByPk(id, { include: presuInclude })
  if (!presu) throw new NotFoundError('Presupuesto no encontrado', { id })
  await assertEmpresaAsignada(presu.empresa_id, userId)
  return withDisponible(presu)
}

const round4Presu = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 10000) / 10000

export async function createPresupuesto(data, userId) {
  const idsCrudos = data.centro_costo_ids?.length ? data.centro_costo_ids : [data.centro_costo_id]
  const ids = [...new Set(idsCrudos.map(Number))]
  const centros = await CentroCosto.findAll({
    where: { id: ids, empresa_id: data.empresa_id },
    attributes: ['id']
  })
  if (centros.length !== ids.length) {
    throw new ValidationError('Un centro de costo no pertenece a la empresa')
  }
  await assertEmpresaAsignada(data.empresa_id, userId)

  const grupo = data.grupo?.trim() ?? ''
  const total = Number(data.monto_asignado)
  const base = {
    empresa_id: data.empresa_id,
    anio: data.anio,
    mes: data.mes,
    grupo
  }

  try {
    if (ids.length === 1) {
      const presu = await PresupuestoCentroCosto.create({
        ...base,
        centro_costo_id: ids[0],
        monto_asignado: total
      })
      return withDisponible(
        await PresupuestoCentroCosto.findByPk(presu.id, { include: presuInclude })
      )
    }
    const cuota = round4Presu(total / ids.length)
    const creados = await sequelize.transaction(async (transaction) => {
      const filas = []
      for (let i = 0; i < ids.length; i += 1) {
        const monto = i === ids.length - 1 ? round4Presu(total - cuota * (ids.length - 1)) : cuota
        filas.push(
          await PresupuestoCentroCosto.create(
            { ...base, centro_costo_id: ids[i], monto_asignado: monto },
            { transaction }
          )
        )
      }
      return filas
    })
    const detalle = await PresupuestoCentroCosto.findAll({
      where: { id: creados.map((f) => f.id) },
      include: presuInclude
    })
    return detalle.map(withDisponible)
  } catch (error) {
    throw toConflict(error, 'Ya existe un presupuesto para ese centro, periodo y grupo')
  }
}
export async function updatePresupuesto(id, data, userId) {
  return sequelize.transaction(async (transaction) => {
    const presu = await PresupuestoCentroCosto.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!presu) throw new NotFoundError('Presupuesto no encontrado', { id })
    await assertEmpresaAsignada(presu.empresa_id, userId)

    const consumo =
      Number(presu.monto_reservado) + Number(presu.monto_comprometido) + Number(presu.monto_real)
    if (data.monto_asignado !== undefined && data.monto_asignado < consumo) {
      throw new ConflictError(
        'La asignacion no puede ser menor que los montos reservados, comprometidos y reales'
      )
    }
    if (
      data.activo === false &&
      (Number(presu.monto_reservado) > 0 ||
        Number(presu.monto_comprometido) > 0 ||
        Number(presu.monto_real) > 0)
    ) {
      throw new ConflictError('No se puede desactivar un presupuesto con movimientos vigentes')
    }

    Object.assign(presu, data)
    presu.updated_at = new Date()
    await presu.save({ transaction })
    const actualizado = await PresupuestoCentroCosto.findByPk(presu.id, {
      include: presuInclude,
      transaction
    })
    return withDisponible(actualizado)
  })
}

export async function deletePresupuesto(id, userId) {
  const presu = await PresupuestoCentroCosto.findByPk(id)
  if (!presu) throw new NotFoundError('Presupuesto no encontrado', { id })
  await assertEmpresaAsignada(presu.empresa_id, userId)

  return sequelize.transaction(async (transaction) => {
    // Lock + recount dentro de la transacción: evita insert concurrente de
    // registrarMovimiento entre count y destroy (FK reject ->500)
    const actual = await PresupuestoCentroCosto.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    const movimientos = await MovimientoPresupuesto.count({
      where: { presupuesto_id: actual.id },
      transaction
    })
    if (movimientos > 0) {
      throw new ConflictError('No se puede eliminar un presupuesto con movimientos')
    }
    await actual.destroy({ transaction })
    return actual
  })
}

export async function listMovimientos(
  page,
  limit,
  factura_id,
  orden_compra_id,
  tipo_movimiento,
  estado,
  fecha_desde,
  fecha_hasta,
  order_by,
  sort_dir
) {
  page = Number(page) || 1
  limit = Number(limit) || 20
  if (page < 1) page = 1
  if (limit < 1) limit = 20

  const where = {}
  if (factura_id) where.factura_id = factura_id
  if (orden_compra_id) where.orden_compra_id = orden_compra_id
  if (tipo_movimiento) where.tipo = tipo_movimiento
  if (estado) where.estado = estado
  if (fecha_desde) where.fecha = { [sequelize.Op.gte]: fecha_desde }
  if (fecha_hasta) {
    if (where.fecha) {
      where.fecha[sequelize.Op.lte] = fecha_hasta
    } else {
      where.fecha = { [sequelize.Op.lte]: fecha_hasta }
    }
  }

  const { rows, count } = await MovimientoPresupuesto.findAndCountAll({
    where,
    include: [{ model: Usuario, as: 'usuario', attributes: ['id', 'nombre_completo'] }],
    order: order_by ? [[order_by, sort_dir || 'DESC']] : [['created_at', 'DESC']],
    limit,
    offset: (page - 1) * limit
  })

  return {
    data: rows.map((m) => ({
      id: m.id,
      tipo: m.tipo,
      presupuesto_id: m.presupuesto_id,
      orden_compra_id: m.orden_compra_id,
      entidad: m.entidad,
      entidad_id: m.entidad_id,
      monto: m.monto,
      usuario: m.usuario ? m.usuario.nombre_completo : null,
      comentario: m.comentario,
      fecha: m.fecha ? (m.fecha.format ? m.fecha.format('YYYY-MM-DD') : m.fecha) : null
    })),
    meta: {
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit)
    }
  }
}

export async function listMovimientosPresupuesto(presupuestoId, userId) {
  const presupuesto = await PresupuestoCentroCosto.findByPk(presupuestoId)
  if (!presupuesto) {
    throw new NotFoundError('Presupuesto no encontrado', { id: presupuestoId })
  }
  await assertEmpresaAsignada(presupuesto.empresa_id, userId)

  const movimientos = await MovimientoPresupuesto.findAll({
    where: { presupuesto_id: presupuesto.id },
    include: [{ model: Usuario, as: 'usuario', attributes: ['id', 'nombre_completo'] }],
    order: [['created_at', 'DESC']]
  })

  return movimientos.map((movimiento) => ({
    id: movimiento.id,
    tipo: movimiento.tipo,
    presupuesto_id: movimiento.presupuesto_id,
    orden_compra_id: movimiento.orden_compra_id,
    entidad: movimiento.entidad,
    entidad_id: movimiento.entidad_id,
    monto: movimiento.monto,
    usuario: movimiento.usuario
      ? {
          id: movimiento.usuario.id,
          nombre_completo: movimiento.usuario.nombre_completo
        }
      : null,
    comentario: movimiento.comentario,
    created_at: movimiento.created_at
  }))
}

const MOVIMIENTO_MENSAJES = {
  reservado: 'El movimiento excede el presupuesto disponible',
  liberacion_reserva: 'La liberacion excede la reserva existente',
  reserva_a_compromiso: 'La conversion excede la reserva existente',
  comprometido: 'El movimiento excede el presupuesto disponible',
  liberacion_compromiso: 'La liberacion excede el compromiso existente',
  comprometido_a_real: 'El monto real excede el compromiso y el presupuesto disponible'
}

export async function registrarMovimiento(data, transaction) {
  const monto = Number(data.monto)
  if (!(monto > 0)) {
    throw new ValidationError('El monto del movimiento debe ser mayor que cero')
  }
  const presu = await PresupuestoCentroCosto.findByPk(data.presupuesto_id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  if (!presu) throw new NotFoundError('Presupuesto no encontrado', { id: data.presupuesto_id })

  const asignado = Number(presu.monto_asignado)
  const reservado = Number(presu.monto_reservado)
  const comprometido = Number(presu.monto_comprometido)
  const real = Number(presu.monto_real)
  const disponible = asignado - reservado - comprometido - real
  const activo = presu.activo === true || presu.activo === 1

  const falla = (tipo) => new ValidationError(MOVIMIENTO_MENSAJES[tipo] || 'Movimiento invalido')

  switch (data.tipo) {
    case 'reservado':
      if (!activo || disponible < monto) throw falla('reservado')
      presu.monto_reservado = reservado + monto
      break
    case 'liberacion_reserva':
      if (reservado < monto) throw falla('liberacion_reserva')
      presu.monto_reservado = reservado - monto
      break
    case 'reserva_a_compromiso':
      if (reservado < monto) throw falla('reserva_a_compromiso')
      presu.monto_reservado = reservado - monto
      presu.monto_comprometido = comprometido + monto
      break
    case 'comprometido':
      if (!activo || disponible < monto) throw falla('comprometido')
      presu.monto_comprometido = comprometido + monto
      break
    case 'liberacion_compromiso':
      if (comprometido < monto) throw falla('liberacion_compromiso')
      presu.monto_comprometido = comprometido - monto
      break
    case 'comprometido_a_real':
      if (!(comprometido >= monto || disponible >= monto - comprometido)) {
        throw falla('comprometido_a_real')
      }
      presu.monto_comprometido = Math.max(comprometido - monto, 0)
      presu.monto_real = real + monto
      break
    default:
      throw new ValidationError('Tipo de movimiento invalido')
  }

  presu.updated_at = new Date()
  await presu.save({ transaction })
  return MovimientoPresupuesto.create(
    {
      presupuesto_id: data.presupuesto_id,
      orden_compra_id: data.orden_compra_id ?? null,
      tipo: data.tipo,
      entidad: data.entidad,
      entidad_id: data.entidad_id,
      monto,
      usuario_id: data.usuario_id,
      comentario: data.comentario ?? null
    },
    { transaction }
  )
}
