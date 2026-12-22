import { Router } from 'express'
import { metodosPagoController } from '../controllers/metodosPago.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createMetodoPagoSchema, updateMetodoPagoSchema } from '../validation/catalog.schema.js'

export const metodosPagoRouter = Router()

metodosPagoRouter.use(authenticate, loadActiveUser)
metodosPagoRouter.get(
  '/opciones',
  requireAnyPermission([
    'ordenes:gestionar',
    'pagos:gestionar',
    'solicitudes:gestionar',
    'facturas:gestionar'
  ]),
  metodosPagoController.opciones
)
metodosPagoRouter.get('/', requirePermission('metodos_pago:gestionar'), metodosPagoController.list)
metodosPagoRouter.get(
  '/:id',
  requirePermission('metodos_pago:gestionar'),
  metodosPagoController.getOne
)
metodosPagoRouter.post(
  '/',
  requirePermission('metodos_pago:gestionar'),
  validateSchema(createMetodoPagoSchema),
  metodosPagoController.create
)
metodosPagoRouter.patch(
  '/:id',
  requirePermission('metodos_pago:gestionar'),
  validateSchema(updateMetodoPagoSchema),
  metodosPagoController.update
)
metodosPagoRouter.delete(
  '/:id',
  requirePermission('metodos_pago:gestionar'),
  metodosPagoController.remove
)
