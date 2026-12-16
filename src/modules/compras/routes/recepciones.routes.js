import { Router } from 'express'
import { recepcionesController } from '../controllers/recepciones.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createRecepcionSchema, updateRecepcionSchema } from '../validation/recepcion.schema.js'

export const recepcionesRouter = Router()

recepcionesRouter.use(authenticate, loadActiveUser)

recepcionesRouter.get(
  '/opciones-ordenes',
  requirePermission('recepciones:gestionar'),
  recepcionesController.opcionesOrdenes
)
recepcionesRouter.get('/', requirePermission('recepciones:gestionar'), recepcionesController.list)
recepcionesRouter.post(
  '/',
  requirePermission('recepciones:gestionar'),
  validateSchema(createRecepcionSchema),
  recepcionesController.create
)
recepcionesRouter.get(
  '/:id',
  requirePermission('recepciones:gestionar'),
  recepcionesController.getOne
)
recepcionesRouter.patch(
  '/:id',
  requirePermission('recepciones:gestionar'),
  validateSchema(updateRecepcionSchema),
  recepcionesController.update
)
recepcionesRouter.delete(
  '/:id',
  requirePermission('recepciones:gestionar'),
  recepcionesController.remove
)
