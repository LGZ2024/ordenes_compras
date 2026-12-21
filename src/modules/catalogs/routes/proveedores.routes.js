import { Router } from 'express'
import { proveedoresController } from '../controllers/proveedores.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createProveedorSchema, updateProveedorSchema } from '../validation/catalog.schema.js'

export const proveedoresRouter = Router()

proveedoresRouter.use(authenticate, loadActiveUser)
proveedoresRouter.get(
  '/opciones',
  requireAnyPermission([
    'cotizaciones:gestionar',
    'proveedores:gestionar',
    'solicitudes:gestionar',
    'pagos:gestionar'
  ]),
  proveedoresController.opciones
)
proveedoresRouter.get('/', requirePermission('proveedores:gestionar'), proveedoresController.list)
proveedoresRouter.get(
  '/:id',
  requirePermission('proveedores:gestionar'),
  proveedoresController.getOne
)
proveedoresRouter.post(
  '/',
  requirePermission('proveedores:gestionar'),
  validateSchema(createProveedorSchema),
  proveedoresController.create
)
proveedoresRouter.patch(
  '/:id',
  requirePermission('proveedores:gestionar'),
  validateSchema(updateProveedorSchema),
  proveedoresController.update
)
proveedoresRouter.delete(
  '/:id',
  requirePermission('proveedores:gestionar'),
  proveedoresController.remove
)
proveedoresRouter.post(
  '/:id/anexo',
  requirePermission('proveedores:gestionar'),
  proveedoresController.subirAnexo
)
proveedoresRouter.get(
  '/:id/anexo/descargar',
  requirePermission('proveedores:gestionar'),
  proveedoresController.descargarAnexo
)
proveedoresRouter.delete(
  '/:id/anexo',
  requirePermission('proveedores:gestionar'),
  proveedoresController.eliminarAnexo
)
