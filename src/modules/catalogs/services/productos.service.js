import { Op } from 'sequelize'
import { Producto } from '../../../models/productos.js'
import { Empresa } from '../../../models/empresas.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { Moneda } from '../../../models/monedas.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const assertRefsActivas = async (data) => {
  if (data.unidad_medida_id != null) {
    const unidad = await UnidadMedida.findByPk(data.unidad_medida_id)
    if (!unidad || !unidad.activo) {
      throw new ValidationError('La unidad de medida no existe o está inactiva')
    }
  }
  if (data.moneda) {
    const moneda = await Moneda.findByPk(data.moneda)
    if (!moneda || !moneda.activo) {
      throw new ValidationError('La moneda no existe o está inactiva')
    }
  }
}

const productoInclude = [
  { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
  { model: UnidadMedida, as: 'unidadMedida', attributes: ['id', 'codigo', 'nombre'] }
]

export async function listProductos(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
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

  if (scope.vacio) return { rows: [], count: 0, page, limit }
  where.empresa_id = scope.ids

  const { rows, count } = await Producto.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: productoInclude
  })
  return { rows, count, page, limit }
}

export async function getProducto(id, userId) {
  const producto = await Producto.findByPk(id, { include: productoInclude })
  if (!producto) throw new NotFoundError('Producto no encontrado', { id })
  await assertEmpresaAsignada(producto.empresa_id, userId)
  return producto
}

export async function createProducto(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)
  await assertRefsActivas(data)
  try {
    const producto = await Producto.create(data)
    return getProducto(producto.id, userId)
  } catch (error) {
    throw toConflict(error, 'El SKU ya existe para esta empresa')
  }
}

export async function updateProducto(id, data, userId) {
  await assertRefsActivas(data)
  const producto = await getProducto(id, userId)
  if (data.empresa_id !== undefined) {
    await assertEmpresaAsignada(data.empresa_id, userId)
  }
  Object.assign(producto, data)
  producto.updated_at = new Date()
  try {
    await producto.save()
    return getProducto(id, userId)
  } catch (error) {
    throw toConflict(error, 'El SKU ya existe para esta empresa')
  }
}

export async function deactivateProducto(id, userId) {
  const producto = await getProducto(id, userId)
  producto.activo = false
  producto.updated_at = new Date()
  await producto.save()
  return producto
}
