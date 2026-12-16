import {
  createUnidadMedida,
  deactivateUnidadMedida,
  getUnidadMedida,
  listUnidadesMedida,
  updateUnidadMedida,
  unidadesOpciones
} from '../services/unidades.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const unidadesController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listUnidadesMedida(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getUnidadMedida(req.params.id))
  },

  async create(req, res) {
    return created(res, await createUnidadMedida(req.body), 'Unidad de medida creada exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updateUnidadMedida(req.params.id, req.body),
      'Unidad de medida actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deactivateUnidadMedida(req.params.id)
    return removed(res, 'Unidad de medida desactivada correctamente')
  },

  async opciones(_req, res) {
    return success(res, await unidadesOpciones())
  }
}
