import {
  aprobarSolicitud,
  createSolicitud,
  deleteSolicitud,
  getSolicitud,
  listSolicitudes,
  rechazarSolicitud,
  setDistribuciones,
  updateSolicitud
} from '../services/solicitudes.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const solicitudesController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listSolicitudes(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getSolicitud(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createSolicitud(req.body, req.currentUser.id),
      'Solicitud creada exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateSolicitud(req.params.id, req.body, req.currentUser.id),
      'Solicitud actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deleteSolicitud(req.params.id, req.currentUser.id)
    return removed(res, 'Solicitud eliminada correctamente')
  },

  async aprobar(req, res) {
    return updated(
      res,
      await aprobarSolicitud(req.params.id, req.currentUser.id),
      'Solicitud aprobada'
    )
  },

  async rechazar(req, res) {
    return updated(
      res,
      await rechazarSolicitud(req.params.id, req.currentUser.id, req.body.motivo_rechazo),
      'Solicitud rechazada'
    )
  },

  async distribuciones(req, res) {
    return updated(
      res,
      await setDistribuciones(req.params.id, req.body, req.currentUser.id),
      'Distribuciones actualizadas'
    )
  }
}
