import { Op } from 'sequelize'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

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

  const { rows, count } = await MetodoPago.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getMetodoPago(id) {
  const metodo = await MetodoPago.findByPk(id)
  if (!metodo) throw new NotFoundError('Método de pago no encontrado', { id })
  return metodo
}

export async function createMetodoPago(data) {
  try {
    return await MetodoPago.create(data)
  } catch (error) {
    throw toConflict(error, 'El método de pago ya existe')
  }
}

export async function updateMetodoPago(id, data) {
  const metodo = await getMetodoPago(id)
  Object.assign(metodo, data)
  metodo.updated_at = new Date()
  try {
    await metodo.save()
    return metodo
  } catch (error) {
    throw toConflict(error, 'El método de pago ya existe')
  }
}

export async function deactivateMetodoPago(id) {
  const metodo = await getMetodoPago(id)
  metodo.activo = false
  metodo.updated_at = new Date()
  await metodo.save()
  return metodo
}

export async function metodosPagoOpciones() {
  return MetodoPago.findAll({
    where: { activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre']
  })
}
