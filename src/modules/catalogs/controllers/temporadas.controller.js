import {
  createTemporada,
  deactivateTemporada,
  getTemporada,
  listTemporadas,
  temporadasOpciones,
  updateTemporada
} from '../services/temporadas.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const temporadasController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listTemporadas(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getTemporada(req.params.id))
  },

  async create(req, res) {
    return created(res, await createTemporada(req.body), 'Temporada creada exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updateTemporada(req.params.id, req.body),
      'Temporada actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deactivateTemporada(req.params.id)
    return removed(res, 'Temporada desactivada correctamente')
  },

  async opciones(_req, res) {
    return success(res, await temporadasOpciones())
  }
}
