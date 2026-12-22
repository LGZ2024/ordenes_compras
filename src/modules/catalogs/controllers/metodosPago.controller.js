import {
  createMetodoPago,
  deactivateMetodoPago,
  getMetodoPago,
  listMetodosPago,
  metodosPagoOpciones,
  updateMetodoPago
} from '../services/metodosPago.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const metodosPagoController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listMetodosPago(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getMetodoPago(req.params.id))
  },

  async create(req, res) {
    return created(res, await createMetodoPago(req.body), 'Método de pago creado exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updateMetodoPago(req.params.id, req.body),
      'Método de pago actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateMetodoPago(req.params.id)
    return removed(res, 'Método de pago desactivado correctamente')
  },

  async opciones(_req, res) {
    return success(res, await metodosPagoOpciones())
  }
}
