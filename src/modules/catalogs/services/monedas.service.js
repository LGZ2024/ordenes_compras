import { Op } from 'sequelize'
import { Moneda } from '../../../models/monedas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

export async function listMonedas(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['codigo', 'nombre'],
    defaultSort: [['codigo', 'ASC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ codigo: { [Op.like]: term } }, { nombre: { [Op.like]: term } }]
  }

  const { rows, count } = await Moneda.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getMoneda(codigo) {
  const moneda = await Moneda.findByPk(codigo)
  if (!moneda) throw new NotFoundError('Moneda no encontrada', { codigo })
  return moneda
}

export async function createMoneda(data) {
  try {
    return await Moneda.create(data)
  } catch (error) {
    throw toConflict(error, 'La moneda ya existe')
  }
}

export async function updateMoneda(codigo, data) {
  const moneda = await getMoneda(codigo)
  if (data.codigo !== undefined && data.codigo !== moneda.codigo) {
    throw new ValidationError('El código de la moneda no se puede cambiar')
  }
  delete data.codigo
  Object.assign(moneda, data)
  try {
    await moneda.save()
    return moneda
  } catch (error) {
    throw toConflict(error, 'La moneda ya existe')
  }
}

export async function deactivateMoneda(codigo) {
  const moneda = await getMoneda(codigo)
  moneda.activo = false
  await moneda.save()
  return moneda
}

export async function monedasOpciones() {
  return Moneda.findAll({
    where: { activo: true },
    order: [['codigo', 'ASC']],
    attributes: ['codigo', 'nombre', 'simbolo']
  })
}
