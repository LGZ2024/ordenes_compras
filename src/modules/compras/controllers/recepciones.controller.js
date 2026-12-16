import {
  createRecepcion,
  deleteRecepcion,
  getRecepcion,
  listRecepciones,
  recepcionesOpcionesOrdenes,
  updateRecepcion
} from '../services/recepciones.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const recepcionesController = {
  async opcionesOrdenes(req, res) {
    return success(res, await recepcionesOpcionesOrdenes(req.query, req.currentUser.id))
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listRecepciones(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getRecepcion(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createRecepcion(req.body, req.currentUser.id),
      'Recepcion creada exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateRecepcion(req.params.id, req.body, req.currentUser.id),
      'Recepcion actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deleteRecepcion(req.params.id, req.currentUser.id)
    return removed(res, 'Recepcion eliminada correctamente')
  }
}
