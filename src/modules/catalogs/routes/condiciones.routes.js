import { Router } from 'express'
import { condicionesController } from '../controllers/condiciones.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createCondicionPagoSchema,
  updateCondicionPagoSchema
} from '../validation/catalog.schema.js'

export const condicionesRouter = Router()

condicionesRouter.use(authenticate, loadActiveUser)
condicionesRouter.get(
  '/opciones',
  requireAnyPermission([
    'proveedores:gestionar',
    'cotizaciones:gestionar',
    'solicitudes:gestionar',
    'ordenes:gestionar'
  ]),
  condicionesController.opciones
)
condicionesRouter.get(
  '/',
  requirePermission('condiciones_pago:gestionar'),
  condicionesController.list
)
condicionesRouter.get(
  '/:id',
  requirePermission('condiciones_pago:gestionar'),
  condicionesController.getOne
)
condicionesRouter.post(
  '/',
  requirePermission('condiciones_pago:gestionar'),
  validateSchema(createCondicionPagoSchema),
  condicionesController.create
)
condicionesRouter.patch(
  '/:id',
  requirePermission('condiciones_pago:gestionar'),
  validateSchema(updateCondicionPagoSchema),
  condicionesController.update
)
condicionesRouter.delete(
  '/:id',
  requirePermission('condiciones_pago:gestionar'),
  condicionesController.remove
)
