import { Router } from 'express'
import { inventarioController } from '../controllers/inventario.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { ajusteSchema, salidaSchema } from '../validation/inventario.schema.js'

export const inventarioRouter = Router()

inventarioRouter.use(authenticate, loadActiveUser)
inventarioRouter.get(
  '/existencias',
  requirePermission('inventario:gestionar'),
  inventarioController.existencias
)
inventarioRouter.get(
  '/movimientos',
  requirePermission('inventario:gestionar'),
  inventarioController.movimientos
)
inventarioRouter.post(
  '/salidas',
  requirePermission('inventario:gestionar'),
  validateSchema(salidaSchema),
  inventarioController.salida
)
inventarioRouter.post(
  '/ajustes',
  requirePermission('inventario:gestionar'),
  validateSchema(ajusteSchema),
  inventarioController.ajuste
)
