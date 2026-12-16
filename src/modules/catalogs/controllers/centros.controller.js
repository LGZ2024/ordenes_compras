import {
  createCentroCosto,
  deactivateCentroCosto,
  getCentroCosto,
  listCentrosCosto,
  updateCentroCosto,
  centrosOpciones
} from '../services/centros.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const centrosController = {
  async opciones(req, res) {
    return success(res, await centrosOpciones(req.currentUser.id, req.query.empresa_id))
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listCentrosCosto(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getCentroCosto(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createCentroCosto(req.body, req.currentUser.id),
      'Centro de costo creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateCentroCosto(req.params.id, req.body, req.currentUser.id),
      'Centro de costo actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateCentroCosto(req.params.id, req.currentUser.id)
    return removed(res, 'Centro de costo desactivado correctamente')
  }
}
