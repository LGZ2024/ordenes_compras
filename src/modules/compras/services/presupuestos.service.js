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
    where: { id: ids, empresa_id: data.empresa_id, activo: true },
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
      // Contrato uniforme: la creación siempre responde array de presupuestos
      return [
        withDisponible(await PresupuestoCentroCosto.findByPk(presu.id, { include: presuInclude }))
      ]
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
    try {
      await presu.save({ transaction })
    } catch (error) {
      throw toConflict(error, 'Ya existe un presupuesto para ese centro, periodo y grupo')
    }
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
    if (!actual) throw new NotFoundError('Presupuesto no encontrado', { id })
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

export async function listMovimientosPresupuesto(presupuestoId, userId, query = {}) {
  const presupuesto = await PresupuestoCentroCosto.findByPk(presupuestoId)
  if (!presupuesto) {
    throw new NotFoundError('Presupuesto no encontrado', { id: presupuestoId })
  }
  await assertEmpresaAsignada(presupuesto.empresa_id, userId)

  const { page, limit, offset, order } = parseListQuery(query, {
    allowedFilters: [],
    allowedSorts: ['id', 'created_at'],
    defaultSort: [
      ['created_at', 'DESC'],
      ['id', 'DESC']
    ]
  })

  const { rows, count } = await MovimientoPresupuesto.findAndCountAll({
    where: { presupuesto_id: presupuesto.id },
    include: [{ model: Usuario, as: 'usuario', attributes: ['id', 'nombre_completo'] }],
    order,
    limit,
    offset,
    distinct: true
  })

  const rowsMapped = rows.map((movimiento) => ({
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

  return { rows: rowsMapped, count, page, limit }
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

const disponibleDe = (fila) =>
  Number(fila.monto_asignado) -
  Number(fila.monto_reservado) -
  Number(fila.monto_comprometido) -
  Number(fila.monto_real)

// Filas activas del pool: primero el periodo exacto (FIFO) y, si se agota sin
// cubrir el monto, continúa con las anuales (mes=0) también en FIFO.
const filasPool = async ({ empresaId, centroCostoId, anio, mes }, transaction) => {
  const base = { empresa_id: empresaId, centro_costo_id: centroCostoId, anio, activo: true }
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

const etiquetaCentro = async (centroCostoId, transaction) => {
  const centro = await CentroCosto.findByPk(centroCostoId, {
    attributes: ['clave', 'nombre'],
    transaction
  })
  return centro ? `${centro.clave} (${centro.nombre})` : `centro #${centroCostoId}`
}

// Todo centro con distribución debe tener presupuesto del periodo (mes exacto o anual).
// Sin filas -> error claro con el centro; el monto que excede se reporta en el pool.
export async function assertPresupuestoConfigurado(
  { empresaId, centroCostoId, anio, mes },
  transaction
) {
  const filas = await filasPool({ empresaId, centroCostoId, anio, mes }, transaction)
  if (!filas.length) {
    const etiqueta = await etiquetaCentro(centroCostoId, transaction)
    const periodo = mes ? `${anio}-${String(mes).padStart(2, '0')}` : `${anio} (anual)`
    throw new ValidationError(
      `El centro de costo ${etiqueta} no tiene presupuesto configurado para ${periodo}`
    )
  }
  return filas
}

// Consumo nuevo (reservado/comprometido) repartido FIFO entre las filas del pool.
// Devuelve [] si el centro no tiene presupuesto (el caller valida antes con assertPresupuestoConfigurado).
export async function registrarMovimientoPool(
  {
    empresaId,
    centroCostoId,
    anio,
    mes,
    tipo,
    monto,
    entidad,
    entidad_id,
    orden_compra_id,
    usuario_id,
    comentario
  },
  transaction
) {
  const filas = await filasPool({ empresaId, centroCostoId, anio, mes }, transaction)
  if (!filas.length) return []
  let restante = round4Presu(monto)
  const aplicados = []
  for (const fila of filas) {
    if (restante <= 0) break
    const disponible = disponibleDe(fila)
    if (disponible <= 0) continue
    const porcion = round4Presu(Math.min(disponible, restante))
    if (porcion <= 0) continue
    await registrarMovimiento(
      {
        presupuesto_id: fila.id,
        tipo,
        entidad,
        entidad_id,
        orden_compra_id: orden_compra_id ?? null,
        monto: porcion,
        usuario_id,
        comentario: comentario ?? null
      },
      transaction
    )
    aplicados.push({ presupuesto_id: fila.id, monto: porcion })
    restante = round4Presu(restante - porcion)
  }
  if (restante > 0) {
    const etiqueta = await etiquetaCentro(centroCostoId, transaction)
    const disponibleTotal = round4Presu(
      filas.reduce((acc, f) => acc + Math.max(disponibleDe(f), 0), 0)
    )
    throw new ValidationError(
      `El centro de costo ${etiqueta} se pasa de su presupuesto: disponible ${disponibleTotal}, solicitado ${round4Presu(monto)}, faltan ${restante}`
    )
  }
  return aplicados
}

// Convierte compromiso a real siguiendo el vivo por fila de esta orden (FIFO por periodo).
// Sin vivo en ninguna fila: null (el caller cae a la fila destino única, comportamiento actual).
export async function registrarConversionRealPool(
  { ordenId, ordenCompraId, centroCostoId, empresaId, anio, mes, monto, usuario_id, comentario },
  transaction
) {
  const [vivos] = await sequelize.query(
    `SELECT mp.presupuesto_id AS presupuestoId,
            SUM(CASE mp.tipo WHEN 'comprometido' THEN mp.monto
                            WHEN 'liberacion_compromiso' THEN -mp.monto
                            WHEN 'comprometido_a_real' THEN -mp.monto ELSE 0 END) AS vivo,
            p.mes AS mesFila
     FROM movimientos_presupuesto mp
     JOIN presupuestos_centro_costo p ON p.id = mp.presupuesto_id
     WHERE mp.entidad = 'orden' AND mp.entidad_id = :ordenId
       AND p.empresa_id = :empresaId AND p.centro_costo_id = :centroCostoId AND p.anio = :anio
       AND p.activo = true AND p.mes IN (:mes, 0)
     GROUP BY mp.presupuesto_id, p.mes
     HAVING vivo > 0
     ORDER BY CASE WHEN p.mes = :mes THEN 0 ELSE 1 END, mp.presupuesto_id ASC`,
    { replacements: { ordenId, empresaId, centroCostoId, anio, mes }, transaction }
  )
  if (!vivos.length) return null
  let restante = round4Presu(monto)
  const aplicados = []
  for (const fila of vivos) {
    if (restante <= 0) break
    const porcion = round4Presu(Math.min(Number(fila.vivo), restante))
    if (porcion <= 0) continue
    await registrarMovimiento(
      {
        presupuesto_id: fila.presupuestoId,
        tipo: 'comprometido_a_real',
        orden_compra_id: ordenCompraId !== undefined ? ordenCompraId : ordenId,
        entidad: 'orden',
        entidad_id: ordenId,
        monto: porcion,
        usuario_id,
        comentario: comentario ?? null
      },
      transaction
    )
    aplicados.push({ presupuesto_id: fila.presupuestoId, monto: porcion })
    restante = round4Presu(restante - porcion)
  }
  return aplicados
}
