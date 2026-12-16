import { Op } from 'sequelize'
import { Proveedor } from '../../../models/proveedores.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError } from '../../../shared/utils/CustomError.js'

const proveedorInclude = [
  {
    model: CondicionPago,
    as: 'condicionPago',
    attributes: ['id', 'nombre', 'dias_credito']
  }
]

export async function listProveedores(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'razon_social', 'rfc'],
    defaultSort: [['id', 'DESC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [
      { razon_social: { [Op.like]: term } },
      { nombre_comercial: { [Op.like]: term } },
      { rfc: { [Op.like]: term } }
    ]
  }

  const { rows, count } = await Proveedor.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: proveedorInclude
  })
  return { rows, count, page, limit }
}

export async function getProveedor(id) {
  const proveedor = await Proveedor.findByPk(id, { include: proveedorInclude })
  if (!proveedor) throw new NotFoundError('Proveedor no encontrado', { id })
  return proveedor
}

export async function createProveedor(data, userId) {
  try {
    const proveedor = await Proveedor.create({ ...data, created_by: userId ?? null })
    return getProveedor(proveedor.id)
  } catch (error) {
    throw toConflict(error, 'El RFC ya existe')
  }
}

export async function updateProveedor(id, data, userId) {
  const proveedor = await getProveedor(id)
  Object.assign(proveedor, data)
  proveedor.updated_at = new Date()
  if (userId !== undefined) proveedor.updated_by = userId
  try {
    await proveedor.save()
    return getProveedor(id)
  } catch (error) {
    throw toConflict(error, 'El RFC ya existe')
  }
}

export async function deactivateProveedor(id, userId) {
  const proveedor = await getProveedor(id)
  proveedor.activo = false
  proveedor.updated_at = new Date()
  if (userId !== undefined) proveedor.deleted_by = userId
  await proveedor.save()
  return proveedor
}

export async function proveedoresOpciones() {
  return Proveedor.findAll({
    where: { activo: true },
    order: [['razon_social', 'ASC']],
    attributes: ['id', 'razon_social', 'nombre_comercial']
  })
}
