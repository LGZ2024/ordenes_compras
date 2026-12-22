import { Op } from 'sequelize'
import { CentroCosto } from '../../../models/centros_costos.js'
import { Empresa } from '../../../models/empresas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const centroInclude = [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]

export async function listCentrosCosto(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'clave', 'nombre'],
    defaultSort: [['id', 'DESC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ nombre: { [Op.like]: term } }, { clave: { [Op.like]: term } }]
  }

  if (scope.vacio) return { rows: [], count: 0, page, limit }
  where.empresa_id = scope.ids

  const { rows, count } = await CentroCosto.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: centroInclude
  })
  return { rows, count, page, limit }
}

export async function getCentroCosto(id, userId) {
  const centro = await CentroCosto.findByPk(id, { include: centroInclude })
  if (!centro) throw new NotFoundError('Centro de costo no encontrado', { id })
  await assertEmpresaAsignada(centro.empresa_id, userId)
  return centro
}

const assertEmpresaActiva = async (empresaId) => {
  const empresa = await Empresa.findByPk(empresaId)
  if (!empresa) throw new ValidationError('La empresa no existe')
  if (!empresa.activo) throw new ValidationError('La empresa está inactiva')
  return empresa
}

export async function createCentroCosto(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)
  await assertEmpresaActiva(data.empresa_id)
  try {
    const centro = await CentroCosto.create(data)
    return getCentroCosto(centro.id, userId)
  } catch (error) {
    throw toConflict(error, 'La clave ya existe para esta empresa')
  }
}

export async function updateCentroCosto(id, data, userId) {
  const centro = await getCentroCosto(id, userId)
  if (data.empresa_id !== undefined) {
    await assertEmpresaAsignada(data.empresa_id, userId)
  }
  Object.assign(centro, data)
  centro.updated_at = new Date()
  try {
    await centro.save()
    return getCentroCosto(id, userId)
  } catch (error) {
    throw toConflict(error, 'La clave ya existe para esta empresa')
  }
}

export async function deactivateCentroCosto(id, userId) {
  const centro = await getCentroCosto(id, userId)
  centro.activo = false
  centro.updated_at = new Date()
  await centro.save()
  return centro
}

export async function centrosOpciones(userId, empresaId) {
  const scope = await empresaScope(userId, empresaId)
  if (scope.vacio) return []
  return CentroCosto.findAll({
    where: { empresa_id: scope.ids, activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'clave', 'nombre']
  })
}
