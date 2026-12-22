import { Op } from 'sequelize'
import { Producto } from '../../../models/productos.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { Moneda } from '../../../models/monedas.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const assertRefsActivas = async (data, actual = null) => {
  if (
    data.unidad_medida_id != null &&
    (!actual || Number(data.unidad_medida_id) !== Number(actual.unidad_medida_id ?? 0))
  ) {
    const unidad = await UnidadMedida.findByPk(data.unidad_medida_id)
    if (!unidad || !unidad.activo) {
      throw new ValidationError('La unidad de medida no existe o está inactiva')
    }
  }
  if (
    data.moneda &&
    (!actual || String(data.moneda).toUpperCase() !== String(actual.moneda || '').toUpperCase())
  ) {
    const moneda = await Moneda.findByPk(data.moneda)
    if (!moneda || !moneda.activo) {
      throw new ValidationError('La moneda no existe o está inactiva')
    }
  }
}

// Catálogo global: sin empresa (todas las empresas pueden usar cualquier producto)
const productoInclude = [
  { model: UnidadMedida, as: 'unidadMedida', attributes: ['id', 'codigo', 'nombre'] }
]

export async function listProductos(query, _userId) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'sku'],
    defaultSort: [['id', 'DESC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ nombre: { [Op.like]: term } }, { sku: { [Op.like]: term } }]
  }

  const { rows, count } = await Producto.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: productoInclude
  })
  return { rows, count, page, limit }
}

export async function getProducto(id, _userId) {
  const producto = await Producto.findByPk(id, { include: productoInclude })
  if (!producto) throw new NotFoundError('Producto no encontrado', { id })
  return producto
}

export async function createProducto(data, userId) {
  await assertRefsActivas(data)
  try {
    const producto = await Producto.create(data)
    return getProducto(producto.id, userId)
  } catch (error) {
    throw toConflict(error, 'El SKU ya existe')
  }
}

export async function updateProducto(id, data, userId) {
  const producto = await getProducto(id, userId)
  await assertRefsActivas(data, producto)
  Object.assign(producto, data)
  producto.updated_at = new Date()
  try {
    await producto.save()
    return getProducto(id, userId)
  } catch (error) {
    throw toConflict(error, 'El SKU ya existe')
  }
}

export async function deactivateProducto(id, userId) {
  const producto = await getProducto(id, userId)
  producto.activo = false
  producto.updated_at = new Date()
  await producto.save()
  return producto
}
