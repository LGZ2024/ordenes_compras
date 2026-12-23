import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { MetodoPagoClaveSat } from '../../../models/metodos_pago_claves_sat.js'
import { FORMAS_PAGO_SAT } from '../../../shared/utils/documentosArchivo.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const clavesSatInclude = [{ model: MetodoPagoClaveSat, as: 'clavesSat', attributes: ['clave_sat'] }]

const normalizarClavesSat = (claves) => {
  if (claves === undefined) return undefined
  const unicas = [...new Set((claves || []).map((c) => String(c).trim().padStart(2, '0')))]
  for (const clave of unicas) {
    if (!Object.hasOwn(FORMAS_PAGO_SAT, clave)) {
      throw new ValidationError(`La clave SAT "${clave}" no existe en el catálogo c_FormaPago`)
    }
  }
  return unicas
}

const conClavesSat = (metodo) => {
  const { clavesSat, ...resto } = metodo?.toJSON ? metodo.toJSON() : metodo
  return { ...resto, claves_sat: (clavesSat || []).map((c) => c.clave_sat) }
}

export async function assertMetodoPagoActivo(metodoPagoId, transaction) {
  if (metodoPagoId == null) return
  const metodo = await MetodoPago.findByPk(metodoPagoId, { transaction })
  if (!metodo?.activo) {
    throw new ValidationError('El método de pago no existe o está inactivo')
  }
}

export async function listMetodosPago(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['nombre', 'id'],
    defaultSort: [['nombre', 'ASC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    where.nombre = { [Op.like]: `%${query.search}%` }
  }

  const { rows, count } = await MetodoPago.findAndCountAll({
    where,
    order,
    limit,
    offset,
    distinct: true,
    include: clavesSatInclude
  })
  return { rows: rows.map(conClavesSat), count, page, limit }
}

export async function getMetodoPago(id) {
  const metodo = await MetodoPago.findByPk(id, { include: clavesSatInclude })
  if (!metodo) throw new NotFoundError('Método de pago no encontrado', { id })
  return conClavesSat(metodo)
}

export async function createMetodoPago(data) {
  const { claves_sat, ...datos } = data
  const claves = normalizarClavesSat(claves_sat)
  try {
    const id = await sequelize.transaction(async (transaction) => {
      const metodo = await MetodoPago.create(datos, { transaction })
      if (claves?.length) {
        await MetodoPagoClaveSat.bulkCreate(
          claves.map((clave_sat) => ({ metodo_pago_id: metodo.id, clave_sat })),
          { transaction }
        )
      }
      return metodo.id
    })
    return getMetodoPago(id)
  } catch (error) {
    throw toConflict(error, 'El método de pago ya existe')
  }
}

export async function updateMetodoPago(id, data) {
  const { claves_sat, ...datos } = data
  const claves = normalizarClavesSat(claves_sat)
  try {
    await sequelize.transaction(async (transaction) => {
      const metodo = await MetodoPago.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
      if (!metodo) throw new NotFoundError('Método de pago no encontrado', { id })
      Object.assign(metodo, datos)
      metodo.updated_at = new Date()
      await metodo.save({ transaction })
      if (claves !== undefined) {
        await MetodoPagoClaveSat.destroy({ where: { metodo_pago_id: id }, transaction })
        if (claves.length) {
          await MetodoPagoClaveSat.bulkCreate(
            claves.map((clave_sat) => ({ metodo_pago_id: id, clave_sat })),
            { transaction }
          )
        }
      }
    })
  } catch (error) {
    if (error instanceof NotFoundError) throw error
    throw toConflict(error, 'El método de pago ya existe')
  }
  return getMetodoPago(id)
}

export async function deactivateMetodoPago(id) {
  const metodo = await MetodoPago.findByPk(id)
  if (!metodo) throw new NotFoundError('Método de pago no encontrado', { id })
  metodo.activo = false
  metodo.updated_at = new Date()
  await metodo.save()
  return getMetodoPago(id)
}

export async function metodosPagoOpciones() {
  const rows = await MetodoPago.findAll({
    where: { activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre'],
    include: clavesSatInclude
  })
  return rows.map(conClavesSat)
}
