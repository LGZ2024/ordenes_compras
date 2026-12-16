import { Router } from 'express'
import { rolesController } from '../controllers/roles.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createRolSchema, setRolPermisosSchema, updateRolSchema } from '../validation/rol.schema.js'

export const rolesRouter = Router()

rolesRouter.use(authenticate, loadActiveUser)
rolesRouter.get('/opciones', requirePermission('usuarios:gestionar'), rolesController.opciones)
rolesRouter.get('/', requirePermission('roles:gestionar'), rolesController.list)
rolesRouter.get('/:id', requirePermission('roles:gestionar'), rolesController.getOne)
rolesRouter.post(
  '/',
  requirePermission('roles:gestionar'),
  validateSchema(createRolSchema),
  rolesController.create
)
rolesRouter.patch(
  '/:id',
  requirePermission('roles:gestionar'),
  validateSchema(updateRolSchema),
  rolesController.update
)
rolesRouter.delete('/:id', requirePermission('roles:gestionar'), rolesController.remove)
rolesRouter.get('/:id/permisos', requirePermission('roles:gestionar'), rolesController.getPermisos)
rolesRouter.put(
  '/:id/permisos',
  requirePermission('roles:gestionar'),
  validateSchema(setRolPermisosSchema),
  rolesController.setPermisos
)
