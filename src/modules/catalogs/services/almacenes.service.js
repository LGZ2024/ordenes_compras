import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Almacen } from '../../../models/almacenes.js'
import { Empresa } from '../../../models/empresas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const almacenInclude = [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]

export async function listAlmacenes(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'codigo', 'nombre'],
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

  const { rows, count } = await Almacen.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: almacenInclude
  })
  return { rows, count, page, limit }
}

export async function getAlmacen(id, userId) {
  const almacen = await Almacen.findByPk(id, { include: almacenInclude })
  if (!almacen) throw new NotFoundError('Almacén no encontrado', { id })
  await assertEmpresaAsignada(almacen.empresa_id, userId)
  return almacen
}

const assertEmpresaActiva = async (empresaId) => {
  const empresa = await Empresa.findByPk(empresaId)
  if (!empresa) throw new ValidationError('La empresa no existe')
  if (!empresa.activo) throw new ValidationError('La empresa está inactiva')
  return empresa
}

const limpiarDefaultsOtros = async (empresaId, exceptoId, transaction) => {
  if (transaction) await Empresa.findByPk(empresaId, { transaction, lock: true })
  await Almacen.update(
    { es_default: false },
    { where: { empresa_id: empresaId, id: { [Op.ne]: exceptoId } }, transaction }
  )
}

export async function createAlmacen(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)
  await assertEmpresaActiva(data.empresa_id)
  if (data.es_default && data.activo === false) {
    throw new ValidationError('Un almacén inactivo no puede ser el default')
  }
  try {
    const almacen = await sequelize.transaction(async (transaction) => {
      // Lock de empresa PRIMERO (orden global): evita ciclo con update concurrente
      await Empresa.findByPk(data.empresa_id, { transaction, lock: true })
      const creado = await Almacen.create(data, { transaction })
      if (data.es_default) await limpiarDefaultsOtros(data.empresa_id, creado.id, transaction)
      return creado
    })
    return getAlmacen(almacen.id, userId)
  } catch (error) {
    throw toConflict(error, 'El código de almacén ya existe para esta empresa')
  }
}

export async function updateAlmacen(id, data, userId) {
  const almacen = await getAlmacen(id, userId)
  if (data.empresa_id !== undefined) {
    await assertEmpresaAsignada(data.empresa_id, userId)
  }
  const activoEfectivo = data.activo ?? almacen.activo
  if (data.es_default === true && !activoEfectivo) {
    throw new ValidationError('Un almacén inactivo no puede ser el default')
  }
  const esDefaultEfectivo = !activoEfectivo ? false : (data.es_default ?? almacen.es_default)
  try {
    await sequelize.transaction(async (transaction) => {
      // Mismo orden global que create: empresa primero, luego el almacén
      await Empresa.findByPk(almacen.empresa_id, { transaction, lock: true })
      Object.assign(almacen, data)
      almacen.es_default = esDefaultEfectivo
      almacen.updated_at = new Date()
      await almacen.save({ transaction })
      if (esDefaultEfectivo === true) {
        await limpiarDefaultsOtros(almacen.empresa_id, almacen.id, transaction)
      }
    })
    return getAlmacen(id, userId)
  } catch (error) {
    throw toConflict(error, 'El código de almacén ya existe para esta empresa')
  }
}

export async function almacenesOpciones(userId, empresaId) {
  const scope = await empresaScope(userId, empresaId)
  if (scope.vacio) return []
  return Almacen.findAll({
    where: { empresa_id: scope.ids, activo: true },
    order: [['codigo', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'es_default', 'empresa_id'],
    include: [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]
  })
}

export async function deactivateAlmacen(id, userId) {
  const almacen = await getAlmacen(id, userId)
  almacen.activo = false
  almacen.es_default = false
  almacen.updated_at = new Date()
  await almacen.save()
  return almacen
}
