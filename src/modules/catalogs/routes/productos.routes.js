import { Router } from 'express'
import { productosController } from '../controllers/productos.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createProductoSchema, updateProductoSchema } from '../validation/catalog.schema.js'

export const productosRouter = Router()

productosRouter.use(authenticate, loadActiveUser)
productosRouter.get(
  '/opciones',
  requireAnyPermission([
    'proveedores:gestionar',
    'productos:gestionar',
    'solicitudes:gestionar',
    'cotizaciones:gestionar',
    'inventario:gestionar',
    'inventario:solicitar'
  ]),
  productosController.opciones
)
productosRouter.get('/', requirePermission('productos:gestionar'), productosController.list)
productosRouter.get('/:id', requirePermission('productos:gestionar'), productosController.getOne)
productosRouter.post(
  '/',
  requirePermission('productos:gestionar'),
  validateSchema(createProductoSchema),
  productosController.create
)
productosRouter.patch(
  '/:id',
  requirePermission('productos:gestionar'),
  validateSchema(updateProductoSchema),
  productosController.update
)
productosRouter.delete('/:id', requirePermission('productos:gestionar'), productosController.remove)
