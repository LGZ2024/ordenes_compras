import {
  almacenesOpciones,
  createAlmacen,
  deactivateAlmacen,
  getAlmacen,
  listAlmacenes,
  updateAlmacen
} from '../services/almacenes.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const almacenesController = {
  async opciones(req, res) {
    return success(res, await almacenesOpciones(req.currentUser.id, req.query.empresa_id))
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listAlmacenes(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getAlmacen(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createAlmacen(req.body, req.currentUser.id),
      'Almacén creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateAlmacen(req.params.id, req.body, req.currentUser.id),
      'Almacén actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateAlmacen(req.params.id, req.currentUser.id)
    return removed(res, 'Almacén desactivado correctamente')
  }
}
