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

export async function resolverMonedaYTipoCambio(codigo) {
  const cod = String(codigo || 'MXN')
    .trim()
    .toUpperCase()
  const moneda = await Moneda.findByPk(cod)
  if (!moneda) throw new NotFoundError('Moneda no encontrada', { codigo: cod })
  if (!moneda.activo) throw new ValidationError('La moneda está inactiva')
  if (cod === 'MXN') {
    return { moneda: moneda.toJSON(), tipo_cambio_mxn: 1, decimales: moneda.decimales ?? 2 }
  }
  const tipoCambio = Number(moneda.tipo_cambio_mxn)
  if (!(tipoCambio > 0)) {
    throw new ValidationError(`Configura el tipo de cambio de ${cod} en el catálogo de Monedas`)
  }
  return {
    moneda: moneda.toJSON(),
    tipo_cambio_mxn: Number(tipoCambio.toFixed(4)),
    decimales: moneda.decimales ?? 2
  }
}

export async function createMoneda(data) {
  if (String(data.codigo || '').toUpperCase() === 'MXN' && data.activo === false) {
    throw new ValidationError('La moneda MXN no se puede desactivar')
  }
  if (data.codigo === 'MXN') data.tipo_cambio_mxn = 1
  else if (!(Number(data.tipo_cambio_mxn) > 0)) {
    throw new ValidationError('tipo_cambio_mxn es requerido para monedas distintas de MXN')
  }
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
  if (moneda.codigo === 'MXN' && data.activo === false) {
    throw new ValidationError('La moneda MXN no se puede desactivar')
  }
  if (moneda.codigo === 'MXN') data.tipo_cambio_mxn = 1
  else if (data.tipo_cambio_mxn === null) {
    throw new ValidationError('tipo_cambio_mxn es requerido para monedas distintas de MXN')
  }
  Object.assign(moneda, data)
  try {
    await moneda.save()
    return moneda
  } catch (error) {
    throw toConflict(error, 'La moneda ya existe')
  }
}

export async function deactivateMoneda(codigo) {
  if (String(codigo).toUpperCase() === 'MXN') {
    throw new ValidationError('La moneda MXN no se puede desactivar')
  }
  const moneda = await getMoneda(codigo)
  moneda.activo = false
  await moneda.save()
  return moneda
}

export async function monedasOpciones() {
  return Moneda.findAll({
    where: {
      activo: true,
      [Op.or]: [{ codigo: 'MXN' }, { tipo_cambio_mxn: { [Op.ne]: null } }]
    },
    order: [['codigo', 'ASC']],
    attributes: ['codigo', 'nombre', 'simbolo', 'tipo_cambio_mxn', 'decimales']
  })
}
