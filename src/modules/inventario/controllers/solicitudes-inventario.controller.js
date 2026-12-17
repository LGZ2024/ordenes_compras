import {
  aprobarSolicitudInventario,
  cancelarSolicitudInventario,
  createSolicitudInventario,
  despacharSolicitudInventario,
  getSolicitudInventario,
  listSolicitudesInventario,
  recibirSolicitudInventario,
  rechazarSolicitudInventario
} from '../services/solicitudes-inventario.service.js'
import { created, paginated, success, updated } from '../../../shared/utils/response.js'

export const solicitudesInventarioController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listSolicitudesInventario(
      req.query,
      req.currentUser.id
    )
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getSolicitudInventario(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createSolicitudInventario(req.body, req.currentUser.id),
      'Solicitud de inventario creada exitosamente'
    )
  },

  async aprobar(req, res) {
    return updated(
      res,
      await aprobarSolicitudInventario(req.params.id, req.currentUser.id),
      'Solicitud aprobada'
    )
  },

  async rechazar(req, res) {
    return updated(
      res,
      await rechazarSolicitudInventario(
        req.params.id,
        req.body.motivo_rechazo,
        req.currentUser.id
      ),
      'Solicitud rechazada'
    )
  },

  async despachar(req, res) {
    return updated(
      res,
      await despacharSolicitudInventario(req.params.id, req.body.detalles, req.currentUser.id),
      'Despacho registrado'
    )
  },

  async recibir(req, res) {
    return updated(
      res,
      await recibirSolicitudInventario(req.params.id, req.body.detalles, req.currentUser.id),
      'Recepción registrada'
    )
  },

  async cancelar(req, res) {
    return updated(
      res,
      await cancelarSolicitudInventario(
        req.params.id,
        req.body.motivo_cancelacion,
        req.currentUser.id
      ),
      'Solicitud cancelada'
    )
  }
}
