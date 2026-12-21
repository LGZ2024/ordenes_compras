import { Op } from 'sequelize'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

export async function listRegimenesFiscales(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo', 'tipo_persona'],
    allowedSorts: ['codigo', 'nombre', 'tipo_persona'],
    defaultSort: [
      ['tipo_persona', 'ASC'],
      ['codigo', 'ASC']
    ]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ codigo: { [Op.like]: term } }, { nombre: { [Op.like]: term } }]
  }

  const { rows, count } = await RegimenFiscal.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getRegimenFiscal(id) {
  const regimen = await RegimenFiscal.findByPk(id)
  if (!regimen) throw new NotFoundError('Régimen fiscal no encontrado', { id })
  return regimen
}

export async function assertRegimenFiscalActivo(regimenId) {
  if (regimenId == null) return null
  const regimen = await RegimenFiscal.findByPk(regimenId)
  if (!regimen) throw new ValidationError('El régimen fiscal no existe')
  if (!regimen.activo) throw new ValidationError('El régimen fiscal está inactivo')
  return regimen
}

export async function createRegimenFiscal(data) {
  try {
    return await RegimenFiscal.create(data)
  } catch (error) {
    throw toConflict(error, 'Ya existe ese código para ese tipo de persona')
  }
}

export async function updateRegimenFiscal(id, data) {
  const regimen = await getRegimenFiscal(id)
  Object.assign(regimen, data)
  regimen.updated_at = new Date()
  try {
    await regimen.save()
    return regimen
  } catch (error) {
    throw toConflict(error, 'Ya existe ese código para ese tipo de persona')
  }
}

export async function deactivateRegimenFiscal(id) {
  const regimen = await getRegimenFiscal(id)
  regimen.activo = false
  regimen.updated_at = new Date()
  await regimen.save()
  return regimen
}

export async function regimenesFiscalesOpciones() {
  return RegimenFiscal.findAll({
    where: { activo: true },
    order: [
      ['tipo_persona', 'ASC'],
      ['codigo', 'ASC']
    ],
    attributes: ['id', 'codigo', 'nombre', 'tipo_persona']
  })
}
