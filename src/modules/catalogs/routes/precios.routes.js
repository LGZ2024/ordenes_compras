import { Router } from 'express'
import { preciosController } from '../controllers/precios.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createProveedorProductoSchema,
  createProveedorServicioSchema,
  updateProveedorProductoSchema,
  updateProveedorServicioSchema
} from '../validation/catalog.schema.js'

export const preciosRouter = Router()

preciosRouter.use(authenticate, loadActiveUser)

preciosRouter.get(
  '/:id/productos',
  requireAnyPermission(['proveedores:gestionar', 'cotizaciones:gestionar']),
  preciosController.listProductos
)
preciosRouter.post(
  '/:id/productos',
  requirePermission('proveedores:gestionar'),
  validateSchema(createProveedorProductoSchema),
  preciosController.createProducto
)
preciosRouter.patch(
  '/:id/productos/:productoId',
  requirePermission('proveedores:gestionar'),
  validateSchema(updateProveedorProductoSchema),
  preciosController.updateProducto
)
preciosRouter.delete(
  '/:id/productos/:productoId',
  requirePermission('proveedores:gestionar'),
  preciosController.removeProducto
)

preciosRouter.get(
  '/:id/servicios',
  requireAnyPermission(['proveedores:gestionar', 'cotizaciones:gestionar']),
  preciosController.listServicios
)
preciosRouter.post(
  '/:id/servicios',
  requirePermission('proveedores:gestionar'),
  validateSchema(createProveedorServicioSchema),
  preciosController.createServicio
)
preciosRouter.patch(
  '/:id/servicios/:servicioId',
  requirePermission('proveedores:gestionar'),
  validateSchema(updateProveedorServicioSchema),
  preciosController.updateServicio
)
preciosRouter.delete(
  '/:id/servicios/:servicioId',
  requirePermission('proveedores:gestionar'),
  preciosController.removeServicio
)
