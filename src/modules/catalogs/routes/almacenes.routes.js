import { Router } from 'express'
import { almacenesController } from '../controllers/almacenes.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createAlmacenSchema, updateAlmacenSchema } from '../validation/catalog.schema.js'

export const almacenesRouter = Router()

almacenesRouter.use(authenticate, loadActiveUser)
almacenesRouter.get(
  '/opciones',
  requireAnyPermission([
    'almacenes:gestionar',
    'inventario:gestionar',
    'inventario:solicitar',
    'recepciones:gestionar'
  ]),
  almacenesController.opciones
)
almacenesRouter.get('/', requirePermission('almacenes:gestionar'), almacenesController.list)
almacenesRouter.get('/:id', requirePermission('almacenes:gestionar'), almacenesController.getOne)
almacenesRouter.post(
  '/',
  requirePermission('almacenes:gestionar'),
  validateSchema(createAlmacenSchema),
  almacenesController.create
)
almacenesRouter.patch(
  '/:id',
  requirePermission('almacenes:gestionar'),
  validateSchema(updateAlmacenSchema),
  almacenesController.update
)
almacenesRouter.delete('/:id', requirePermission('almacenes:gestionar'), almacenesController.remove)
