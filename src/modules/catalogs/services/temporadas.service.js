import { Op } from 'sequelize'
import { Temporada } from '../../../models/temporadas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

export async function listTemporadas(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['temporada'],
    defaultSort: [['temporada', 'ASC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    where.temporada = { [Op.like]: `%${query.search}%` }
  }

  const { rows, count } = await Temporada.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getTemporada(id) {
  const temporada = await Temporada.findByPk(id)
  if (!temporada) throw new NotFoundError('Temporada no encontrada', { id })
  return temporada
}

export async function assertTemporadaActiva(temporadaId) {
  if (temporadaId == null) {
    throw new ValidationError('temporada_id es requerido')
  }
  const temporada = await Temporada.findByPk(temporadaId)
  if (!temporada) throw new ValidationError('La temporada no existe')
  if (!temporada.activo) throw new ValidationError('La temporada está inactiva')
  return temporada
}

export async function createTemporada(data) {
  try {
    return await Temporada.create(data)
  } catch (error) {
    throw toConflict(error, 'La temporada ya existe')
  }
}

export async function updateTemporada(id, data) {
  const temporada = await getTemporada(id)
  if (data.temporada !== undefined && data.temporada !== temporada.temporada) {
    throw new ValidationError('La temporada no se puede cambiar')
  }
  delete data.temporada
  Object.assign(temporada, data)
  temporada.updated_at = new Date()
  try {
    await temporada.save()
    return temporada
  } catch (error) {
    throw toConflict(error, 'La temporada ya existe')
  }
}

export async function deactivateTemporada(id) {
  const temporada = await getTemporada(id)
  temporada.activo = false
  temporada.updated_at = new Date()
  await temporada.save()
  return temporada
}

export async function temporadasOpciones() {
  return Temporada.findAll({
    where: { activo: true },
    order: [['temporada', 'ASC']],
    attributes: ['id', 'temporada']
  })
}
