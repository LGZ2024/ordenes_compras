import { Router } from 'express'
import { permisosController } from '../controllers/permisos.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createPermisoSchema,
  setPermisoAccionesSchema,
  updatePermisoSchema
} from '../validation/permiso.schema.js'

export const permisosRouter = Router()

permisosRouter.use(authenticate, loadActiveUser)
permisosRouter.get('/opciones', requirePermission('roles:gestionar'), permisosController.opciones)
permisosRouter.get('/', requirePermission('permisos:gestionar'), permisosController.list)
permisosRouter.get(
  '/catalogo',
  requirePermission('permisos:gestionar'),
  permisosController.catalogo
)
permisosRouter.get('/:id', requirePermission('permisos:gestionar'), permisosController.getOne)
permisosRouter.post(
  '/',
  requirePermission('permisos:gestionar'),
  validateSchema(createPermisoSchema),
  permisosController.create
)
permisosRouter.patch(
  '/:id',
  requirePermission('permisos:gestionar'),
  validateSchema(updatePermisoSchema),
  permisosController.update
)
permisosRouter.delete('/:id', requirePermission('permisos:gestionar'), permisosController.remove)
permisosRouter.put(
  '/:id/acciones',
  requirePermission('permisos:gestionar'),
  validateSchema(setPermisoAccionesSchema),
  permisosController.setAcciones
)
