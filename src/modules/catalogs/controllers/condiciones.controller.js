import {
  createCondicionPago,
  deactivateCondicionPago,
  getCondicionPago,
  condicionesOpciones,
  listCondicionesPago,
  updateCondicionPago
} from '../services/condiciones.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const condicionesController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listCondicionesPago(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getCondicionPago(req.params.id))
  },

  async create(req, res) {
    return created(
      res,
      await createCondicionPago(req.body),
      'Condición de pago creada exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateCondicionPago(req.params.id, req.body),
      'Condición de pago actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deactivateCondicionPago(req.params.id)
    return removed(res, 'Condición de pago desactivada correctamente')
  },

  async opciones(_req, res) {
    return success(res, await condicionesOpciones())
  }
}
