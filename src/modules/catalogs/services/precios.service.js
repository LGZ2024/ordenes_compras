import { ProveedorProducto } from '../../../models/proveedor_productos.js'
import { ProveedorServicio } from '../../../models/proveedor_servicios.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Moneda } from '../../../models/monedas.js'
import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const assertProveedorActivo = async (proveedorId) => {
  const proveedor = await assertProveedor(proveedorId)
  if (!proveedor.activo) throw new ValidationError('El proveedor está inactivo')
  return proveedor
}

const productoInclude = [{ model: Producto, as: 'producto', attributes: ['id', 'sku', 'nombre'] }]
const servicioInclude = [
  { model: Servicio, as: 'servicio', attributes: ['id', 'codigo', 'nombre'] }
]

const assertProveedor = async (proveedorId) => {
  const proveedor = await Proveedor.findByPk(proveedorId)
  if (!proveedor) throw new NotFoundError('Proveedor no encontrado', { id: proveedorId })
  return proveedor
}

const assertMonedaActiva = async (codigo) => {
  const moneda = await Moneda.findByPk(codigo)
  if (!moneda || !moneda.activo) {
    throw new ValidationError('La moneda no existe o está inactiva')
  }
  return moneda
}

// ---- Productos ----

export async function listPrecioProductos(proveedorId, _userId) {
  await assertProveedor(proveedorId)
  return ProveedorProducto.findAll({
    where: { proveedor_id: proveedorId },
    include: productoInclude,
    order: [['producto_id', 'ASC']],
    // Guard defensivo: el diálogo de precios carga todo en memoria
    limit: 1000
  })
}

export async function addPrecioProducto(proveedorId, data, _userId) {
  await assertProveedorActivo(proveedorId)
  const producto = await Producto.findByPk(data.producto_id)
  if (!producto) throw new NotFoundError('Producto no encontrado', { id: data.producto_id })
  if (!producto.activo) throw new ValidationError('El producto está inactivo')
  await assertMonedaActiva(data.moneda || 'MXN')
  try {
    return await ProveedorProducto.create({ ...data, proveedor_id: proveedorId })
  } catch (error) {
    throw toConflict(error, 'Este producto ya tiene precio para este proveedor')
  }
}

export async function updatePrecioProducto(proveedorId, productoId, data, _userId) {
  await assertProveedorActivo(proveedorId)
  const row = await ProveedorProducto.findOne({
    where: { proveedor_id: proveedorId, producto_id: productoId },
    include: productoInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de producto no encontrado', { productoId })
  }
  const producto = await Producto.findByPk(row.producto_id)
  if (!producto) throw new NotFoundError('Producto no encontrado', { id: row.producto_id })
  if (!producto.activo) throw new ValidationError('El producto está inactivo')
  if (data.moneda != null) await assertMonedaActiva(data.moneda)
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

export async function deactivatePrecioProducto(proveedorId, productoId, _userId) {
  await assertProveedor(proveedorId)
  const row = await ProveedorProducto.findOne({
    where: { proveedor_id: proveedorId, producto_id: productoId },
    include: productoInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de producto no encontrado', { productoId })
  }
  row.activo = false
  row.updated_at = new Date()
  await row.save()
  return row
}

// ---- Servicios ----

export async function listPrecioServicios(proveedorId, _userId) {
  await assertProveedor(proveedorId)
  return ProveedorServicio.findAll({
    where: { proveedor_id: proveedorId },
    include: servicioInclude,
    order: [['servicio_id', 'ASC']],
    limit: 1000
  })
}

export async function addPrecioServicio(proveedorId, data, _userId) {
  await assertProveedorActivo(proveedorId)
  const servicio = await Servicio.findByPk(data.servicio_id)
  if (!servicio) throw new NotFoundError('Servicio no encontrado', { id: data.servicio_id })
  if (!servicio.activo) throw new ValidationError('El servicio está inactivo')
  await assertMonedaActiva(data.moneda || 'MXN')
  try {
    return await ProveedorServicio.create({ ...data, proveedor_id: proveedorId })
  } catch (error) {
    throw toConflict(error, 'Este servicio ya tiene precio para este proveedor')
  }
}

export async function updatePrecioServicio(proveedorId, servicioId, data, _userId) {
  await assertProveedorActivo(proveedorId)
  const row = await ProveedorServicio.findOne({
    where: { proveedor_id: proveedorId, servicio_id: servicioId },
    include: servicioInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de servicio no encontrado', { servicioId })
  }
  const servicio = await Servicio.findByPk(row.servicio_id)
  if (!servicio) throw new NotFoundError('Servicio no encontrado', { id: row.servicio_id })
  if (!servicio.activo) throw new ValidationError('El servicio está inactivo')
  if (data.moneda != null) await assertMonedaActiva(data.moneda)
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

export async function deactivatePrecioServicio(proveedorId, servicioId, _userId) {
  await assertProveedor(proveedorId)
  const row = await ProveedorServicio.findOne({
    where: { proveedor_id: proveedorId, servicio_id: servicioId },
    include: servicioInclude
  })
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new NotFoundError('Precio de servicio no encontrado', { servicioId })
  }
  row.activo = false
  row.updated_at = new Date()
  await row.save()
  return row
}
