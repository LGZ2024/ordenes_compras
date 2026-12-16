import { Router } from 'express'
import { presupuestosController } from '../controllers/presupuestos.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createPresupuestoSchema,
  updatePresupuestoSchema
} from '../validation/presupuesto.schema.js'

export const presupuestosRouter = Router()

presupuestosRouter.use(authenticate, loadActiveUser)

presupuestosRouter.get(
  '/',
  requirePermission('presupuestos:gestionar'),
  presupuestosController.list
)
presupuestosRouter.post(
  '/',
  requirePermission('presupuestos:gestionar'),
  validateSchema(createPresupuestoSchema),
  presupuestosController.create
)
presupuestosRouter.get(
  '/:id/movimientos',
  requirePermission('presupuestos:gestionar'),
  presupuestosController.movimientos
)
presupuestosRouter.get(
  '/:id',
  requirePermission('presupuestos:gestionar'),
  presupuestosController.getOne
)
presupuestosRouter.patch(
  '/:id',
  requirePermission('presupuestos:gestionar'),
  validateSchema(updatePresupuestoSchema),
  presupuestosController.update
)
presupuestosRouter.delete(
  '/:id',
  requirePermission('presupuestos:gestionar'),
  presupuestosController.remove
)
