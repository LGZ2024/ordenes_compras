import { Router } from 'express'
import { regimenesFiscalesController } from '../controllers/regimenesFiscales.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createRegimenFiscalSchema,
  updateRegimenFiscalSchema
} from '../validation/catalog.schema.js'

export const regimenesFiscalesRouter = Router()

regimenesFiscalesRouter.use(authenticate, loadActiveUser)
regimenesFiscalesRouter.get(
  '/opciones',
  requireAnyPermission([
    'regimenes:gestionar',
    'proveedores:gestionar',
    'empresas:gestionar',
    'facturas:gestionar'
  ]),
  regimenesFiscalesController.opciones
)
regimenesFiscalesRouter.get(
  '/',
  requirePermission('regimenes:gestionar'),
  regimenesFiscalesController.list
)
regimenesFiscalesRouter.get(
  '/:id',
  requirePermission('regimenes:gestionar'),
  regimenesFiscalesController.getOne
)
regimenesFiscalesRouter.post(
  '/',
  requirePermission('regimenes:gestionar'),
  validateSchema(createRegimenFiscalSchema),
  regimenesFiscalesController.create
)
regimenesFiscalesRouter.patch(
  '/:id',
  requirePermission('regimenes:gestionar'),
  validateSchema(updateRegimenFiscalSchema),
  regimenesFiscalesController.update
)
regimenesFiscalesRouter.delete(
  '/:id',
  requirePermission('regimenes:gestionar'),
  regimenesFiscalesController.remove
)
