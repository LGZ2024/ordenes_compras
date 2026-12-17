import {
  eliminarDocumento,
  obtenerDescarga,
  subirDocumento
} from '../services/factura-documentos.service.js'
import { created, updated } from '../../../shared/utils/response.js'
import { ValidationError } from '../../../shared/utils/CustomError.js'

export const facturaDocumentosController = {
  async subir(req, res) {
    const crudo = req.files?.archivo
    const archivo = Array.isArray(crudo) ? crudo[0] : crudo
    if (!archivo) throw new ValidationError('Debe enviar un archivo')
    return created(
      res,
      await subirDocumento(req.params.id, archivo, req.currentUser.id),
      'Documento adjunto registrado'
    )
  },

  async descargar(req, res) {
    const { rutaAbsoluta, nombreDescarga, mime } = await obtenerDescarga(
      req.params.id,
      req.params.documentoId,
      req.currentUser.id
    )
    const nombreAscii = nombreDescarga.replace(/[^\x20-\x7E"]/g, '_').replaceAll('"', '')
    res.set('Content-Type', mime)
    res.set('Content-Disposition', `inline; filename="${nombreAscii}"`)
    res.set('X-Content-Type-Options', 'nosniff')
    return res.sendFile(rutaAbsoluta)
  },

  async eliminar(req, res) {
    return updated(
      res,
      await eliminarDocumento(req.params.id, req.params.documentoId, req.currentUser.id),
      'Documento eliminado'
    )
  }
}
