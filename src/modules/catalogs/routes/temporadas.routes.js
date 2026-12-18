import { Router } from 'express'
import { temporadasController } from '../controllers/temporadas.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createTemporadaSchema, updateTemporadaSchema } from '../validation/catalog.schema.js'

export const temporadasRouter = Router()

temporadasRouter.use(authenticate, loadActiveUser)
temporadasRouter.get(
  '/opciones',
  requireAnyPermission(['temporadas:gestionar', 'solicitudes:gestionar']),
  temporadasController.opciones
)
temporadasRouter.get('/', requirePermission('temporadas:gestionar'), temporadasController.list)
temporadasRouter.get('/:id', requirePermission('temporadas:gestionar'), temporadasController.getOne)
temporadasRouter.post(
  '/',
  requirePermission('temporadas:gestionar'),
  validateSchema(createTemporadaSchema),
  temporadasController.create
)
temporadasRouter.patch(
  '/:id',
  requirePermission('temporadas:gestionar'),
  validateSchema(updateTemporadaSchema),
  temporadasController.update
)
temporadasRouter.delete(
  '/:id',
  requirePermission('temporadas:gestionar'),
  temporadasController.remove
)
