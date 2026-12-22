import {
  eliminarDocumento,
  obtenerDescarga,
  subirDocumento
} from '../services/pago-documentos.service.js'
import { enviarDescarga } from '../services/adjuntos.service.js'
import { created, updated } from '../../../shared/utils/response.js'
import { ValidationError } from '../../../shared/utils/CustomError.js'

export const pagoDocumentosController = {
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
    const descarga = await obtenerDescarga(
      req.params.id,
      req.params.documentoId,
      req.currentUser.id
    )
    return enviarDescarga(res, descarga, { inline: req.query.inline !== '0' })
  },

  async eliminar(req, res) {
    return updated(
      res,
      await eliminarDocumento(req.params.id, req.params.documentoId, req.currentUser.id, {
        motivo: req.body?.motivo
      }),
      'Documento eliminado'
    )
  }
}
