import {
  addPrecioProducto,
  addPrecioServicio,
  deactivatePrecioProducto,
  deactivatePrecioServicio,
  listPrecioProductos,
  listPrecioServicios,
  updatePrecioProducto,
  updatePrecioServicio
} from '../services/precios.service.js'
import { created, removed, success, updated } from '../../../shared/utils/response.js'

export const preciosController = {
  async listProductos(req, res) {
    return success(res, await listPrecioProductos(req.params.id, req.currentUser.id))
  },

  async createProducto(req, res) {
    return created(
      res,
      await addPrecioProducto(req.params.id, req.body, req.currentUser.id),
      'Precio agregado exitosamente'
    )
  },

  async updateProducto(req, res) {
    return updated(
      res,
      await updatePrecioProducto(
        req.params.id,
        req.params.productoId,
        req.body,
        req.currentUser.id
      ),
      'Precio actualizado correctamente'
    )
  },

  async removeProducto(req, res) {
    await deactivatePrecioProducto(req.params.id, req.params.productoId, req.currentUser.id)
    return removed(res, 'Precio desactivado correctamente')
  },

  async listServicios(req, res) {
    return success(res, await listPrecioServicios(req.params.id, req.currentUser.id))
  },

  async createServicio(req, res) {
    return created(
      res,
      await addPrecioServicio(req.params.id, req.body, req.currentUser.id),
      'Precio agregado exitosamente'
    )
  },

  async updateServicio(req, res) {
    return updated(
      res,
      await updatePrecioServicio(
        req.params.id,
        req.params.servicioId,
        req.body,
        req.currentUser.id
      ),
      'Precio actualizado correctamente'
    )
  },

  async removeServicio(req, res) {
    await deactivatePrecioServicio(req.params.id, req.params.servicioId, req.currentUser.id)
    return removed(res, 'Precio desactivado correctamente')
  }
}
