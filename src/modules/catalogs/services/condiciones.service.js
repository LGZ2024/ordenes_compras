import { Op } from 'sequelize'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError } from '../../../shared/utils/CustomError.js'

export async function listCondicionesPago(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['nombre', 'dias_credito'],
    defaultSort: [['nombre', 'ASC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    where.nombre = { [Op.like]: `%${query.search}%` }
  }

  const { rows, count } = await CondicionPago.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getCondicionPago(id) {
  const condicion = await CondicionPago.findByPk(id)
  if (!condicion) throw new NotFoundError('Condición de pago no encontrada', { id })
  return condicion
}

export async function createCondicionPago(data) {
  try {
    return await CondicionPago.create(data)
  } catch (error) {
    throw toConflict(error, 'La condición de pago ya existe')
  }
}

export async function updateCondicionPago(id, data) {
  const condicion = await getCondicionPago(id)
  Object.assign(condicion, data)
  condicion.updated_at = new Date()
  try {
    await condicion.save()
    return condicion
  } catch (error) {
    throw toConflict(error, 'La condición de pago ya existe')
  }
}

export async function deactivateCondicionPago(id) {
  const condicion = await getCondicionPago(id)
  condicion.activo = false
  condicion.updated_at = new Date()
  await condicion.save()
  return condicion
}

export async function condicionesOpciones() {
  return CondicionPago.findAll({
    where: { activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre', 'dias_credito']
  })
}
