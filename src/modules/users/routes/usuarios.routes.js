import { Router } from 'express'
import { usuariosController } from '../controllers/usuarios.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createUsuarioSchema,
  resetPasswordSchema,
  setUsuarioEmpresasSchema,
  updateUsuarioSchema
} from '../validation/usuario.schema.js'

export const usuariosRouter = Router()

usuariosRouter.use(authenticate, loadActiveUser)
usuariosRouter.get('/me', usuariosController.me)
usuariosRouter.get('/', requirePermission('usuarios:gestionar'), usuariosController.list)
usuariosRouter.get('/:id', requirePermission('usuarios:gestionar'), usuariosController.getOne)
usuariosRouter.post(
  '/',
  requirePermission('usuarios:gestionar'),
  validateSchema(createUsuarioSchema),
  usuariosController.create
)
usuariosRouter.patch(
  '/:id',
  requirePermission('usuarios:gestionar'),
  validateSchema(updateUsuarioSchema),
  usuariosController.update
)
usuariosRouter.delete('/:id', requirePermission('usuarios:gestionar'), usuariosController.remove)
usuariosRouter.put(
  '/:id/password',
  requirePermission('usuarios:gestionar'),
  validateSchema(resetPasswordSchema),
  usuariosController.resetPassword
)
usuariosRouter.put(
  '/:id/empresas',
  requirePermission('usuarios:gestionar'),
  validateSchema(setUsuarioEmpresasSchema),
  usuariosController.setEmpresas
)
