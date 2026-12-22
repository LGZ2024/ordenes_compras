import { readFile } from 'node:fs/promises'
import sequelize from '../../../db/db.js'
import { assertEmpresaAsignada } from '../../../shared/utils/empresaAccess.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import logger from '../../../shared/utils/logger.js'
import {
  MAX_BYTES_DOCUMENTO,
  borrarArchivo,
  detectarDocumento,
  guardarArchivo,
  nombreSeguro,
  rutaAbsolutaDe
} from '../../../shared/utils/documentosArchivo.js'

// Servicio de adjuntos PDF/XML parametrizable por entidad (factura, orden, pago).
// config: { ModeloDocumento, fkCampo, carpeta, estadosSubida, cargar(tx,id,lock)->{entidad,empresaId}, validarXml? }
export function crearServicioAdjuntos(config) {
  const {
    ModeloDocumento,
    fkCampo,
    carpeta,
    estadosSubida,
    estadosEliminacion = ['borrador'],
    alEliminar,
    cargar,
    validarXml,
    tiposPermitidos = ['pdf', 'xml']
  } = config

  const sinRuta = (documento) => {
    const { ruta_relativa: _ruta, ...safe } = documento.toJSON()
    return safe
  }

  const cargarDocumento = async (entidadId, documentoId, userId, transaction, lock = false) => {
    const { entidad, empresaId } = await cargar(transaction, entidadId, lock)
    await assertEmpresaAsignada(empresaId, userId)
    const documento = await ModeloDocumento.findOne({
      where: { id: documentoId, [fkCampo]: entidad.id },
      ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
      transaction
    })
    if (!documento) throw new NotFoundError('Documento no encontrado', { id: documentoId })
    return { entidad, documento }
  }

  async function subir(entidadId, archivo, userId) {
    // express-fileupload en prod usa temp files: data viene vacío y el
    // contenido está en tempFilePath (en tests con memoria, en data).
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
    if (!buffer?.length) {
      throw new ValidationError('Debe enviar un archivo')
    }
    if (buffer.length > MAX_BYTES_DOCUMENTO) {
      throw new ValidationError('El archivo excede el máximo de 10 MB')
    }
    const detectado = await detectarDocumento(buffer)
    if (!detectado || !tiposPermitidos.includes(detectado.tipo)) {
      throw new ValidationError(
        tiposPermitidos.includes('imagen')
          ? 'Solo se aceptan archivos PDF, XML o imagen'
          : 'Solo se aceptan archivos PDF o XML'
      )
    }

    let rutaAbsoluta = null
    try {
      return await sequelize.transaction(async (transaction) => {
        const { entidad, empresaId } = await cargar(transaction, entidadId, true)
        await assertEmpresaAsignada(empresaId, userId)
        if (!estadosSubida.includes(entidad.estado)) {
          throw new ConflictError('No se pueden adjuntar documentos en este estado')
        }
        if (detectado.tipo === 'xml' && validarXml) {
          await validarXml({ entidad, buffer }, transaction)
        }

        const guardado = await guardarArchivo(carpeta, entidad.id, detectado.tipo, buffer)
        rutaAbsoluta = guardado.rutaAbsoluta

        const documento = await ModeloDocumento.create(
          {
            [fkCampo]: entidad.id,
            tipo: detectado.tipo,
            nombre_original: nombreSeguro(archivo.name),
            ruta_relativa: guardado.rutaRelativa,
            mime: detectado.mime,
            tamano_bytes: buffer.length,
            created_by: userId
          },
          { transaction }
        )
        return sinRuta(documento)
      })
    } catch (error) {
      if (rutaAbsoluta) await borrarArchivo(rutaAbsoluta)
      throw error
    }
  }

  async function descargar(entidadId, documentoId, userId) {
    const { documento } = await cargarDocumento(entidadId, documentoId, userId)
    return {
      rutaAbsoluta: rutaAbsolutaDe(documento.ruta_relativa),
      nombreDescarga: nombreSeguro(documento.nombre_original),
      mime: documento.mime
    }
  }

  async function eliminar(entidadId, documentoId, userId, opciones = {}) {
    const motivo = String(opciones.motivo || '').trim()
    let rutaAbsoluta = null
    await sequelize.transaction(async (transaction) => {
      const { entidad, documento } = await cargarDocumento(
        entidadId,
        documentoId,
        userId,
        transaction,
        true
      )
      if (!estadosEliminacion.includes(entidad.estado)) {
        throw new ConflictError(
          `Solo se pueden eliminar documentos en estado ${estadosEliminacion.join(' o ')}`
        )
      }
      // Fuera de borrador la baja de evidencia exige motivo (y hook de auditoría si la entidad lo define)
      if (entidad.estado !== 'borrador' && !motivo) {
        throw new ValidationError('El motivo es obligatorio para eliminar este documento')
      }
      if (alEliminar && entidad.estado !== 'borrador') {
        await alEliminar(transaction, entidad, documento, userId, motivo)
      }
      rutaAbsoluta = rutaAbsolutaDe(documento.ruta_relativa)
      await documento.destroy({ transaction })
    })
    if (rutaAbsoluta) {
      await borrarArchivo(rutaAbsoluta).catch((error) =>
        logger.warn('No se pudo borrar archivo adjunto', { rutaAbsoluta, error: error.message })
      )
    }
    return { id: documentoId, eliminado: true }
  }

  return { subir, descargar, eliminar }
}

// Respuesta de descarga: inline (PDF legible en navegador) por defecto;
// con ?inline=0 se fuerza attachment (descarga). Siempre nosniff.
export function enviarDescarga(
  res,
  { rutaAbsoluta, nombreDescarga, mime },
  { inline = true } = {}
) {
  const nombreAscii = nombreDescarga.replace(/[^\x20-\x7E"]/g, '_').replaceAll('"', '')
  // XML inline se renderiza como HTML/script en el navegador (XSS): siempre attachment.
  const esXml = /xml/i.test(mime || '') || /\.xml$/i.test(nombreDescarga || '')
  const disposicion = inline && !esXml ? 'inline' : 'attachment'
  res.set('Content-Type', mime)
  res.set('Content-Disposition', `${disposicion}; filename="${nombreAscii}"`)
  res.set('X-Content-Type-Options', 'nosniff')
  return res.sendFile(rutaAbsoluta)
}
