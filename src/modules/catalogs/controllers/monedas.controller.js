import {
  createMoneda,
  deactivateMoneda,
  getMoneda,
  listMonedas,
  monedasOpciones,
  updateMoneda
} from '../services/monedas.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const monedasController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listMonedas(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getMoneda(req.params.codigo))
  },

  async create(req, res) {
    return created(res, await createMoneda(req.body), 'Moneda creada exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updateMoneda(req.params.codigo, req.body),
      'Moneda actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deactivateMoneda(req.params.codigo)
    return removed(res, 'Moneda desactivada correctamente')
  },

  async opciones(_req, res) {
    return success(res, await monedasOpciones())
  }
}
