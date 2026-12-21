import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'
import {
  createEmpresa,
  deactivateEmpresa,
  getEmpresa,
  listEmpresas,
  listEmpresasActivas,
  updateEmpresa
} from '../services/empresas.service.js'

export const empresasController = {
  async list(_req, res) {
    return success(res, await listEmpresasActivas())
  },

  async listTodas(req, res) {
    const { rows, count, page, limit } = await listEmpresas(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getEmpresa(req.params.id))
  },

  async create(req, res) {
    return created(res, await createEmpresa(req.body), 'Empresa creada exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updateEmpresa(req.params.id, req.body),
      'Empresa actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deactivateEmpresa(req.params.id)
    return removed(res, 'Empresa desactivada correctamente')
  }
}
