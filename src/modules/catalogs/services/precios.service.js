import { ProveedorProducto } from '../../../models/proveedor_productos.js'
import { ProveedorServicio } from '../../../models/proveedor_servicios.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertEmpresaAsignada, empresaIdsDeUsuario } from '../../../shared/utils/empresaAccess.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const assertProveedorActivo = async (proveedorId) => {
  const proveedor = await assertProveedor(proveedorId)
  if (!proveedor.activo) throw new ValidationError('El proveedor está inactivo')
  return proveedor
}

const productoInclude = [
  { model: Producto, as: 'producto', attributes: ['id', 'sku', 'nombre', 'empresa_id'] }
]
const servicioInclude = [
  { model: Servicio, as: 'servicio', attributes: ['id', 'codigo', 'nombre', 'empresa_id'] }
]

const assertProveedor = async (proveedorId) => {
  const proveedor = await Proveedor.findByPk(proveedorId)
  if (!proveedor) throw new NotFoundError('Proveedor no encontrado', { id: proveedorId })
  return proveedor
}

// ---- Productos ----

export async function listPrecioProductos(proveedorId, userId) {
  await assertProveedor(proveedorId)
  const empresaIds = await empresaIdsDeUsuario(userId)
  if (!empresaIds.length) return []
  const rows = await ProveedorProducto.findAll({
    where: { proveedor_id: proveedorId },
    include: productoInclude,
    order: [['producto_id', 'ASC']]
  })
  return rows.filter((row) => empresaIds.includes(row.producto.empresa_id))
}

export async function addPrecioProducto(proveedorId, data, userId) {
  await assertProveedorActivo(proveedorId)
  const producto = await Producto.findByPk(data.producto_id)
  if (!producto) throw new NotFoundError('Producto no encontrado', { id: data.producto_id })
  if (!producto.activo) throw new ValidationError('El producto está inactivo')
  await assertEmpresaAsignada(producto.empresa_id, userId)
  try {
    return await ProveedorProducto.create({ ...data, proveedor_id: proveedorId })
  } catch (error) {
    throw toConflict(error, 'Este producto ya tiene precio para este proveedor')
  }
}

export async function updatePrecioProducto(proveedorId, productoId, data, userId) {
  await assertProveedor(proveedorId)
  const row = await ProveedorProducto.findOne({
    where: { proveedor_id: proveedorId, producto_id: productoId },
    include: productoInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de producto no encontrado', { productoId })
  }
  await assertEmpresaAsignada(row.producto.empresa_id, userId)
  const { producto_id: _producto_id, ...fields } = data
  Object.assign(row, fields)
  row.updated_at = new Date()
  try {
    await row.save()
    return row
  } catch (error) {
    throw toConflict(error, 'No se pudo actualizar el precio')
  }
}

export async function deactivatePrecioProducto(proveedorId, productoId, userId) {
  await assertProveedor(proveedorId)
  const row = await ProveedorProducto.findOne({
    where: { proveedor_id: proveedorId, producto_id: productoId },
    include: productoInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de producto no encontrado', { productoId })
  }
  await assertEmpresaAsignada(row.producto.empresa_id, userId)
  row.activo = false
  row.updated_at = new Date()
  await row.save()
  return row
}

// ---- Servicios ----

export async function listPrecioServicios(proveedorId, userId) {
  await assertProveedor(proveedorId)
  const empresaIds = await empresaIdsDeUsuario(userId)
  if (!empresaIds.length) return []
  const rows = await ProveedorServicio.findAll({
    where: { proveedor_id: proveedorId },
    include: servicioInclude,
    order: [['servicio_id', 'ASC']]
  })
  return rows.filter((row) => empresaIds.includes(row.servicio.empresa_id))
}

export async function addPrecioServicio(proveedorId, data, userId) {
  await assertProveedorActivo(proveedorId)
  const servicio = await Servicio.findByPk(data.servicio_id)
  if (!servicio) throw new NotFoundError('Servicio no encontrado', { id: data.servicio_id })
  if (!servicio.activo) throw new ValidationError('El servicio está inactivo')
  await assertEmpresaAsignada(servicio.empresa_id, userId)
  try {
    return await ProveedorServicio.create({ ...data, proveedor_id: proveedorId })
  } catch (error) {
    throw toConflict(error, 'Este servicio ya tiene precio para este proveedor')
  }
}

export async function updatePrecioServicio(proveedorId, servicioId, data, userId) {
  await assertProveedor(proveedorId)
  const row = await ProveedorServicio.findOne({
    where: { proveedor_id: proveedorId, servicio_id: servicioId },
    include: servicioInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de servicio no encontrado', { servicioId })
  }
  await assertEmpresaAsignada(row.servicio.empresa_id, userId)
  const { servicio_id: _servicio_id, ...fields } = data
  Object.assign(row, fields)
  row.updated_at = new Date()
  try {
    await row.save()
    return row
  } catch (error) {
    throw toConflict(error, 'No se pudo actualizar el precio')
  }
}

export async function deactivatePrecioServicio(proveedorId, servicioId, userId) {
  await assertProveedor(proveedorId)
  const row = await ProveedorServicio.findOne({
    where: { proveedor_id: proveedorId, servicio_id: servicioId },
    include: servicioInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de servicio no encontrado', { servicioId })
  }
  await assertEmpresaAsignada(row.servicio.empresa_id, userId)
  row.activo = false
  row.updated_at = new Date()
  await row.save()
  return row
}
