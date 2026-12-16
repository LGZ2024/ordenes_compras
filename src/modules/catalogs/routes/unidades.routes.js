import { Router } from 'express'
import { unidadesController } from '../controllers/unidades.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createUnidadMedidaSchema, updateUnidadMedidaSchema } from '../validation/catalog.schema.js'

export const unidadesRouter = Router()

unidadesRouter.use(authenticate, loadActiveUser)
unidadesRouter.get(
  '/opciones',
  requireAnyPermission(['productos:gestionar', 'servicios:gestionar', 'solicitudes:gestionar']),
  unidadesController.opciones
)
unidadesRouter.get('/', requirePermission('unidades_medida:gestionar'), unidadesController.list)
unidadesRouter.get(
  '/:id',
  requirePermission('unidades_medida:gestionar'),
  unidadesController.getOne
)
unidadesRouter.post(
  '/',
  requirePermission('unidades_medida:gestionar'),
  validateSchema(createUnidadMedidaSchema),
  unidadesController.create
)
unidadesRouter.patch(
  '/:id',
  requirePermission('unidades_medida:gestionar'),
  validateSchema(updateUnidadMedidaSchema),
  unidadesController.update
)
unidadesRouter.delete(
  '/:id',
  requirePermission('unidades_medida:gestionar'),
  unidadesController.remove
)
