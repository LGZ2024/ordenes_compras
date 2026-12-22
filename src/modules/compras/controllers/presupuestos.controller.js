import {
  createPresupuesto,
  deletePresupuesto,
  getPresupuesto,
  listMovimientosPresupuesto,
  listPresupuestos,
  updatePresupuesto
} from '../services/presupuestos.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const presupuestosController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listPresupuestos(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getPresupuesto(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createPresupuesto(req.body, req.currentUser.id),
      'Presupuesto creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updatePresupuesto(req.params.id, req.body, req.currentUser.id),
      'Presupuesto actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deletePresupuesto(req.params.id, req.currentUser.id)
    return removed(res, 'Presupuesto eliminado correctamente')
  },

  async movimientos(req, res) {
    const { rows, count, page, limit } = await listMovimientosPresupuesto(
      req.params.id,
      req.currentUser.id,
      req.query
    )
    return paginated(res, rows, count, page, limit)
  }
}
