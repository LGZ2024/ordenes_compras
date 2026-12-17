import {
  createProducto,
  deactivateProducto,
  getProducto,
  listProductos,
  updateProducto
} from '../services/productos.service.js'
import { productosOpciones } from '../services/referencias.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const productosController = {
  async opciones(req, res) {
    return success(res, await productosOpciones(req.currentUser.id, req.query.empresa_id))
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listProductos(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getProducto(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createProducto(req.body, req.currentUser.id),
      'Producto creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateProducto(req.params.id, req.body, req.currentUser.id),
      'Producto actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateProducto(req.params.id, req.currentUser.id)
    return removed(res, 'Producto desactivado correctamente')
  }
}
