import { Op } from 'sequelize'
import { Proveedor } from '../../../models/proveedores.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { ProveedorProducto } from '../../../models/proveedor_productos.js'
import { ProveedorServicio } from '../../../models/proveedor_servicios.js'
import { assertRegimenFiscalActivo } from './regimenesFiscales.service.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { readFile } from 'node:fs/promises'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import {
  MAX_BYTES_DOCUMENTO,
  borrarArchivo,
  detectarDocumento,
  guardarArchivo,
  nombreSeguro,
  rutaAbsolutaDe
} from '../../../shared/utils/documentosArchivo.js'

const proveedorInclude = [
  {
    model: CondicionPago,
    as: 'condicionPago',
    attributes: ['id', 'nombre', 'dias_credito']
  },
  {
    model: RegimenFiscal,
    as: 'regimenFiscal',
    attributes: ['id', 'codigo', 'nombre', 'tipo_persona']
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

const assertCondicionActiva = async (condicionPagoId) => {
  if (condicionPagoId == null) return
  const condicion = await CondicionPago.findByPk(condicionPagoId)
  if (!condicion || !condicion.activo) {
    throw new ValidationError('La condición de pago no existe o está inactiva')
  }
}

export async function createProveedor(data, userId) {
  await assertRegimenFiscalActivo(data.regimen_fiscal_id)
  await assertCondicionActiva(data.condicion_pago_id)
  try {
    const proveedor = await Proveedor.create({ ...data, created_by: userId ?? null })
    return getProveedor(proveedor.id)
  } catch (error) {
    throw toConflict(error, 'El RFC ya existe')
  }
}

export async function updateProveedor(id, data, userId) {
  const proveedor = await getProveedor(id)
  // Solo validar activo cuando el valor cambia: una referencia ya inactiva no debe
  // bloquear la edición de otros campos (el select la conserva visible como inactiva).
  if (
    data.regimen_fiscal_id !== undefined &&
    Number(data.regimen_fiscal_id ?? 0) !== Number(proveedor.regimen_fiscal_id ?? 0)
  ) {
    await assertRegimenFiscalActivo(data.regimen_fiscal_id)
  }
  if (
    data.condicion_pago_id !== undefined &&
    Number(data.condicion_pago_id ?? 0) !== Number(proveedor.condicion_pago_id ?? 0)
  ) {
    await assertCondicionActiva(data.condicion_pago_id)
  }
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
  proveedor.deleted_by = null
  if (userId !== undefined) proveedor.updated_by = userId
  await proveedor.save()
  return proveedor
}

// Liga producto/servicio al proveedor con el último precio capturado (solicitud directa o cotización).
// Si ya existe el link, se actualiza precio/moneda al último; si no existe, se crea.
export async function asegurarPrecioReferenciaProveedor(
  { proveedorId, tipoConcepto, referenciaId, precioUnitario, moneda, diasEntrega },
  transaction
) {
  if (!proveedorId || !referenciaId || !(Number(precioUnitario) > 0)) return null
  const esServicio = tipoConcepto === 'servicio'
  const Modelo = esServicio ? ProveedorServicio : ProveedorProducto
  const campoRef = esServicio ? 'servicio_id' : 'producto_id'
  const [fila, creado] = await Modelo.findOrCreate({
    where: { proveedor_id: proveedorId, [campoRef]: referenciaId },
    defaults: {
      precio_unitario: Number(precioUnitario),
      moneda: moneda || 'MXN',
      dias_entrega: diasEntrega ?? null,
      activo: true
    },
    transaction
  })
  if (!creado) {
    fila.precio_unitario = Number(precioUnitario)
    fila.moneda = moneda || fila.moneda || 'MXN'
    if (diasEntrega != null) fila.dias_entrega = diasEntrega
    fila.activo = true
    fila.updated_at = new Date()
    await fila.save({ transaction })
  }
  return fila
}

export async function subirAnexoProveedor(id, archivo, userId) {
  let buffer = archivo?.data?.length ? archivo.data : null
  if (!buffer && archivo?.tempFilePath) {
    try {
      buffer = await readFile(archivo.tempFilePath)
    } catch {
      buffer = null
    } finally {
      await borrarArchivo(archivo.tempFilePath)
    }
  }
  if (!buffer?.length) throw new ValidationError('Debe enviar un archivo')
  if (buffer.length > MAX_BYTES_DOCUMENTO) {
    throw new ValidationError('El archivo excede el máximo de 10 MB')
  }
  const detectado = await detectarDocumento(buffer)
  if (!detectado) throw new ValidationError('Solo se aceptan archivos PDF, XML o imagen')

  const proveedor = await getProveedor(id)
  const rutaAnterior = proveedor.anexo_ruta ? rutaAbsolutaDe(proveedor.anexo_ruta) : null
  const guardado = await guardarArchivo('proveedores', proveedor.id, detectado.tipo, buffer)
  proveedor.anexo_nombre = nombreSeguro(archivo.name)
  proveedor.anexo_ruta = guardado.rutaRelativa
  proveedor.anexo_mime = detectado.mime
  proveedor.updated_at = new Date()
  if (userId !== undefined) proveedor.updated_by = userId
  try {
    await proveedor.save()
  } catch (error) {
    await borrarArchivo(guardado.rutaAbsoluta)
    throw error
  }
  if (rutaAnterior && rutaAnterior !== guardado.rutaAbsoluta) await borrarArchivo(rutaAnterior)
  return getProveedor(id)
}

export async function obtenerAnexoProveedor(id) {
  const proveedor = await getProveedor(id)
  if (!proveedor.anexo_ruta) throw new NotFoundError('El proveedor no tiene anexo', { id })
  return {
    rutaAbsoluta: rutaAbsolutaDe(proveedor.anexo_ruta),
    nombreDescarga: nombreSeguro(proveedor.anexo_nombre || 'anexo'),
    mime: proveedor.anexo_mime || 'application/octet-stream'
  }
}

export async function eliminarAnexoProveedor(id, userId) {
  const proveedor = await getProveedor(id)
  const ruta = proveedor.anexo_ruta ? rutaAbsolutaDe(proveedor.anexo_ruta) : null
  proveedor.anexo_nombre = null
  proveedor.anexo_ruta = null
  proveedor.anexo_mime = null
  proveedor.updated_at = new Date()
  if (userId !== undefined) proveedor.updated_by = userId
  await proveedor.save()
  if (ruta) await borrarArchivo(ruta)
  return getProveedor(id)
}

export async function proveedoresOpciones() {
  return Proveedor.findAll({
    where: { activo: true },
    order: [['razon_social', 'ASC']],
    attributes: ['id', 'razon_social', 'nombre_comercial']
  })
}
