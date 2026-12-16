import { success } from '../../../shared/utils/response.js'
import { listEmpresasActivas } from '../services/empresas.service.js'

export const empresasController = {
  async list(_req, res) {
    return success(res, await listEmpresasActivas())
  }
}
