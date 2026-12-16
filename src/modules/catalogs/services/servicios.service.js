import { Op } from 'sequelize'
import { Servicio } from '../../../models/servicios.js'
import { Empresa } from '../../../models/empresas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { NotFoundError } from '../../../shared/utils/CustomError.js'

const servicioInclude = [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]

export async function listServicios(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'codigo'],
    defaultSort: [['id', 'DESC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ nombre: { [Op.like]: term } }, { codigo: { [Op.like]: term } }]
  }

  if (scope.vacio) return { rows: [], count: 0, page, limit }
  where.empresa_id = scope.ids

  const { rows, count } = await Servicio.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: servicioInclude
  })
  return { rows, count, page, limit }
}

export async function getServicio(id, userId) {
  const servicio = await Servicio.findByPk(id, { include: servicioInclude })
  if (!servicio) throw new NotFoundError('Servicio no encontrado', { id })
  await assertEmpresaAsignada(servicio.empresa_id, userId)
  return servicio
}

export async function createServicio(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)
  try {
    const servicio = await Servicio.create(data)
    return getServicio(servicio.id, userId)
  } catch (error) {
    throw toConflict(error, 'El código ya existe para esta empresa')
  }
}

export async function updateServicio(id, data, userId) {
  const servicio = await getServicio(id, userId)
  if (data.empresa_id !== undefined) {
    await assertEmpresaAsignada(data.empresa_id, userId)
  }
  Object.assign(servicio, data)
  servicio.updated_at = new Date()
  try {
    await servicio.save()
    return getServicio(id, userId)
  } catch (error) {
    throw toConflict(error, 'El código ya existe para esta empresa')
  }
}

export async function deactivateServicio(id, userId) {
  const servicio = await getServicio(id, userId)
  servicio.activo = false
  servicio.updated_at = new Date()
  await servicio.save()
  return servicio
}
