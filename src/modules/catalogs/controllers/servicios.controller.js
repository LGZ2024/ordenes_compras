import {
  createServicio,
  deactivateServicio,
  getServicio,
  listServicios,
  updateServicio
} from '../services/servicios.service.js'
import { serviciosOpciones } from '../services/referencias.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const serviciosController = {
  async opciones(req, res) {
    return success(res, await serviciosOpciones(req.currentUser.id, req.query.empresa_id))
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listServicios(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getServicio(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createServicio(req.body, req.currentUser.id),
      'Servicio creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateServicio(req.params.id, req.body, req.currentUser.id),
      'Servicio actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateServicio(req.params.id, req.currentUser.id)
    return removed(res, 'Servicio desactivado correctamente')
  }
}
