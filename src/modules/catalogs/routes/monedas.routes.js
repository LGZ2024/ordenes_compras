import { Router } from 'express'
import { monedasController } from '../controllers/monedas.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createMonedaSchema, updateMonedaSchema } from '../validation/catalog.schema.js'

export const monedasRouter = Router()

monedasRouter.use(authenticate, loadActiveUser)
monedasRouter.get(
  '/opciones',
  requireAnyPermission([
    'productos:gestionar',
    'servicios:gestionar',
    'proveedores:gestionar',
    'cotizaciones:gestionar',
    'solicitudes:gestionar',
    'pagos:gestionar',
    'ordenes:gestionar',
    'facturas:gestionar'
  ]),
  monedasController.opciones
)
monedasRouter.get('/', requirePermission('monedas:gestionar'), monedasController.list)
monedasRouter.get('/:codigo', requirePermission('monedas:gestionar'), monedasController.getOne)
monedasRouter.post(
  '/',
  requirePermission('monedas:gestionar'),
  validateSchema(createMonedaSchema),
  monedasController.create
)
monedasRouter.patch(
  '/:codigo',
  requirePermission('monedas:gestionar'),
  validateSchema(updateMonedaSchema),
  monedasController.update
)
monedasRouter.delete('/:codigo', requirePermission('monedas:gestionar'), monedasController.remove)
