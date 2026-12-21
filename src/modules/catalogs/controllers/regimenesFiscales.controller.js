import {
  createRegimenFiscal,
  deactivateRegimenFiscal,
  getRegimenFiscal,
  listRegimenesFiscales,
  regimenesFiscalesOpciones,
  updateRegimenFiscal
} from '../services/regimenesFiscales.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const regimenesFiscalesController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listRegimenesFiscales(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getRegimenFiscal(req.params.id))
  },

  async create(req, res) {
    return created(res, await createRegimenFiscal(req.body), 'Régimen fiscal creado exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updateRegimenFiscal(req.params.id, req.body),
      'Régimen fiscal actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateRegimenFiscal(req.params.id)
    return removed(res, 'Régimen fiscal desactivado correctamente')
  },

  async opciones(_req, res) {
    return success(res, await regimenesFiscalesOpciones())
  }
}
