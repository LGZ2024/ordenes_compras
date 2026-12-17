import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import sequelize from '../../../db/db.js'
import { FacturaProveedor } from '../../../models/facturas_proveedor.js'
import { FacturaDocumento } from '../../../models/factura_documentos.js'
import { paths } from '../../../config/paths.js'
import { assertEmpresaAsignada } from '../../../shared/utils/empresaAccess.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import logger from '../../../shared/utils/logger.js'

const MAX_BYTES = 10 * 1024 * 1024
const ESTADOS_CON_ADJUNTOS = ['borrador', 'pendiente_revision', 'aprobada']

// Tipo por contenido real, nunca por extension ni mime declarado.
const detectarDocumento = async (buffer) => {
  const ft = await fileTypeFromBuffer(buffer)
  if (ft?.mime === 'application/pdf') return { tipo: 'pdf', mime: 'application/pdf' }
  const texto = buffer.subarray(0, 2048).toString('utf8').replace(/^﻿/, '').trimStart()
  if (texto.startsWith('<?xml') || texto.startsWith('<Comprobante')) {
    const mime =
      ft?.mime === 'application/xml' || ft?.mime === 'text/xml' ? ft.mime : 'application/xml'
    return { tipo: 'xml', mime }
  }
  return null
}

const extraerUuidXml = (buffer) => {
  const match = buffer
    .toString('utf8')
    .match(/UUID="([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})"/)
  return match ? match[1].toUpperCase() : null
}

const nombreSeguro = (name) => {
  const base =
    String(name ?? 'archivo')
      .replaceAll('\\', '/')
      .split('/')
      .pop() ?? ''
  const limpio = [...base]
    .filter((ch) => {
      const c = ch.codePointAt(0)
      return c >= 32 && c !== 127
    })
    .join('')
    .slice(0, 255)
  return limpio || 'archivo'
}

const sinRuta = (documento) => {
  const { ruta_relativa: _ruta, ...safe } = documento.toJSON()
  return safe
}

export async function subirDocumento(facturaId, archivo, userId) {
  if (!archivo?.data?.length) {
    throw new ValidationError('Debe enviar un archivo')
  }
  if (archivo.data.length > MAX_BYTES) {
    throw new ValidationError('El archivo excede el máximo de 10 MB')
  }
  const detectado = await detectarDocumento(archivo.data)
  if (!detectado) {
    throw new ValidationError('Solo se aceptan archivos PDF o XML')
  }

  let rutaAbsoluta = null
  try {
    return await sequelize.transaction(async (transaction) => {
      const factura = await FacturaProveedor.findByPk(facturaId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
      if (!factura) throw new NotFoundError('Factura no encontrada', { id: facturaId })
      await assertEmpresaAsignada(factura.empresa_id, userId)
      if (!ESTADOS_CON_ADJUNTOS.includes(factura.estado)) {
        throw new ConflictError('No se pueden adjuntar documentos a una factura en este estado')
      }

      if (detectado.tipo === 'xml') {
        const uuidXml = extraerUuidXml(archivo.data)
        if (uuidXml) {
          if (factura.uuid_cfdi && uuidXml !== String(factura.uuid_cfdi).toUpperCase()) {
            throw new ValidationError('El UUID del XML no coincide con el UUID de la factura')
          }
          if (!factura.uuid_cfdi) {
            factura.uuid_cfdi = uuidXml
            factura.updated_at = new Date()
            await factura.save({ transaction })
          }
        }
      }

      const nombreArchivo = `${randomUUID()}.${detectado.tipo}`
      const rutaRelativa = `facturas/${factura.id}/${nombreArchivo}`
      rutaAbsoluta = join(paths.uploads, rutaRelativa)
      await mkdir(dirname(rutaAbsoluta), { recursive: true })
      await writeFile(rutaAbsoluta, archivo.data)

      const documento = await FacturaDocumento.create(
        {
          factura_id: factura.id,
          tipo: detectado.tipo,
          nombre_original: nombreSeguro(archivo.name),
          ruta_relativa: rutaRelativa,
          mime: detectado.mime,
          tamano_bytes: archivo.data.length,
          created_by: userId
        },
        { transaction }
      )
      return sinRuta(documento)
    })
  } catch (error) {
    if (rutaAbsoluta) await unlink(rutaAbsoluta).catch(() => {})
    throw error
  }
}

const cargarFacturaYDocumento = async (
  facturaId,
  documentoId,
  userId,
  transaction,
  lock = false
) => {
  const factura = await FacturaProveedor.findByPk(facturaId, {
    attributes: ['id', 'empresa_id', 'estado'],
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {})
  })
  if (!factura) throw new NotFoundError('Factura no encontrada', { id: facturaId })
  await assertEmpresaAsignada(factura.empresa_id, userId)
  const documento = await FacturaDocumento.findOne({
    where: { id: documentoId, factura_id: factura.id },
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
    transaction
  })
  if (!documento) throw new NotFoundError('Documento no encontrado', { id: documentoId })
  return { factura, documento }
}

export async function obtenerDescarga(facturaId, documentoId, userId) {
  const { documento } = await cargarFacturaYDocumento(facturaId, documentoId, userId)
  return {
    rutaAbsoluta: join(paths.uploads, documento.ruta_relativa),
    nombreDescarga: nombreSeguro(documento.nombre_original),
    mime: documento.mime
  }
}

export async function eliminarDocumento(facturaId, documentoId, userId) {
  let rutaAbsoluta = null
  await sequelize.transaction(async (transaction) => {
    const { factura, documento } = await cargarFacturaYDocumento(
      facturaId,
      documentoId,
      userId,
      transaction,
      true
    )
    if (factura.estado !== 'borrador') {
      throw new ConflictError('Solo se pueden eliminar documentos de una factura en borrador')
    }
    rutaAbsoluta = join(paths.uploads, documento.ruta_relativa)
    await documento.destroy({ transaction })
  })
  if (rutaAbsoluta) {
    await unlink(rutaAbsoluta).catch((error) =>
      logger.warn('No se pudo borrar archivo adjunto', { rutaAbsoluta, error: error.message })
    )
  }
  return { id: documentoId, eliminado: true }
}
