import { Router } from 'express'
import { serviciosController } from '../controllers/servicios.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createServicioSchema, updateServicioSchema } from '../validation/catalog.schema.js'

export const serviciosRouter = Router()

serviciosRouter.use(authenticate, loadActiveUser)
serviciosRouter.get(
  '/opciones',
  requireAnyPermission([
    'proveedores:gestionar',
    'servicios:gestionar',
    'solicitudes:gestionar',
    'cotizaciones:gestionar',
    'inventario:gestionar',
    'inventario:solicitar'
  ]),
  serviciosController.opciones
)
serviciosRouter.get('/', requirePermission('servicios:gestionar'), serviciosController.list)
serviciosRouter.get('/:id', requirePermission('servicios:gestionar'), serviciosController.getOne)
serviciosRouter.post(
  '/',
  requirePermission('servicios:gestionar'),
  validateSchema(createServicioSchema),
  serviciosController.create
)
serviciosRouter.patch(
  '/:id',
  requirePermission('servicios:gestionar'),
  validateSchema(updateServicioSchema),
  serviciosController.update
)
serviciosRouter.delete('/:id', requirePermission('servicios:gestionar'), serviciosController.remove)
