import {
  listExistencias,
  listMovimientos,
  registrarAjuste
} from '../services/inventario.service.js'
import { created, paginated } from '../../../shared/utils/response.js'

export const inventarioController = {
  async existencias(req, res) {
    const { rows, count, page, limit } = await listExistencias(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async movimientos(req, res) {
    const { rows, count, page, limit } = await listMovimientos(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async ajuste(req, res) {
    return created(
      res,
      await registrarAjuste(req.body, req.currentUser.id),
      'Ajuste registrado exitosamente'
    )
  }
}
