import {
  aplicarPago,
  cancelarPago,
  createPago,
  getPago,
  listFacturasDisponibles,
  listPagos,
  enviarComprobantePago,
  procesarPago,
  quitarAplicacion,
  updatePago
} from '../services/pagos.service.js'
import { created, paginated, success, updated } from '../../../shared/utils/response.js'

export const pagosController = {
  async list(req, res) {
    const query = req.validatedQuery ?? req.query
    const { rows, count, page, limit } = await listPagos(query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getPago(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(res, await createPago(req.body, req.currentUser.id), 'Pago creado exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updatePago(req.params.id, req.body, req.currentUser.id),
      'Pago actualizado exitosamente'
    )
  },

  async aplicar(req, res) {
    return created(
      res,
      await aplicarPago(req.params.id, req.body, req.currentUser.id),
      'Aplicación registrada'
    )
  },

  async quitarAplicacion(req, res) {
    return updated(
      res,
      await quitarAplicacion(req.params.id, req.params.aplicacionId, req.currentUser.id),
      'Aplicación eliminada'
    )
  },

  async procesar(req, res) {
    return updated(res, await procesarPago(req.params.id, req.currentUser.id), 'Pago procesado')
  },

  async enviarComprobante(req, res) {
    return updated(
      res,
      await enviarComprobantePago(req.params.id, req.currentUser.id),
      'Comprobante enviado al proveedor'
    )
  },

  async cancelar(req, res) {
    return updated(
      res,
      await cancelarPago(req.params.id, req.body.motivo_cancelacion, req.currentUser.id),
      'Pago cancelado'
    )
  },

  async disponibles(req, res) {
    const query = req.validatedQuery ?? req.query
    return success(res, await listFacturasDisponibles(query, req.currentUser.id))
  }
}
