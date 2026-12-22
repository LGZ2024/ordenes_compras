import { Op } from 'sequelize'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

export async function listUnidadesMedida(query = {}) {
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

  const { rows, count } = await UnidadMedida.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getUnidadMedida(id) {
  const unidad = await UnidadMedida.findByPk(id)
  if (!unidad) throw new NotFoundError('Unidad de medida no encontrada', { id })
  return unidad
}

export async function createUnidadMedida(data) {
  try {
    return await UnidadMedida.create(data)
  } catch (error) {
    throw toConflict(error, 'La unidad de medida ya existe')
  }
}

export async function updateUnidadMedida(id, data) {
  const unidad = await getUnidadMedida(id)
  if (data.codigo !== undefined && data.codigo !== unidad.codigo) {
    throw new ValidationError('El código de la unidad no se puede cambiar')
  }
  delete data.codigo
  Object.assign(unidad, data)
  unidad.updated_at = new Date()
  try {
    await unidad.save()
    return unidad
  } catch (error) {
    throw toConflict(error, 'La unidad de medida ya existe')
  }
}

export async function deactivateUnidadMedida(id) {
  const unidad = await getUnidadMedida(id)
  unidad.activo = false
  unidad.updated_at = new Date()
  await unidad.save()
  return unidad
}

export async function unidadesOpciones() {
  return UnidadMedida.findAll({
    where: { activo: true },
    order: [['codigo', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'permite_decimales']
  })
}
