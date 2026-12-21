import { Router } from 'express'
import { centrosController } from '../controllers/centros.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createCentroCostoSchema, updateCentroCostoSchema } from '../validation/catalog.schema.js'

export const centrosRouter = Router()

centrosRouter.use(authenticate, loadActiveUser)
centrosRouter.get(
  '/opciones',
  requireAnyPermission([
    'solicitudes:gestionar',
    'centros_costos:gestionar',
    'presupuestos:gestionar',
    'inventario:gestionar',
    'inventario:solicitar'
  ]),
  centrosController.opciones
)
centrosRouter.get('/', requirePermission('centros_costos:gestionar'), centrosController.list)
centrosRouter.get('/:id', requirePermission('centros_costos:gestionar'), centrosController.getOne)
centrosRouter.post(
  '/',
  requirePermission('centros_costos:gestionar'),
  validateSchema(createCentroCostoSchema),
  centrosController.create
)
centrosRouter.patch(
  '/:id',
  requirePermission('centros_costos:gestionar'),
  validateSchema(updateCentroCostoSchema),
  centrosController.update
)
centrosRouter.delete(
  '/:id',
  requirePermission('centros_costos:gestionar'),
  centrosController.remove
)
