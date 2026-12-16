import {
  createProveedor,
  deactivateProveedor,
  getProveedor,
  listProveedores,
  proveedoresOpciones,
  updateProveedor
} from '../services/proveedores.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const proveedoresController = {
  async opciones(_req, res) {
    return success(res, await proveedoresOpciones())
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listProveedores(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getProveedor(req.params.id))
  },

  async create(req, res) {
    return created(
      res,
      await createProveedor(req.body, req.currentUser.id),
      'Proveedor creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateProveedor(req.params.id, req.body, req.currentUser.id),
      'Proveedor actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateProveedor(req.params.id, req.currentUser.id)
    return removed(res, 'Proveedor desactivado correctamente')
  }
}
