import { Router } from 'express'
import { empresasController } from '../controllers/empresas.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createEmpresaSchema, updateEmpresaSchema } from '../validation/empresa.schema.js'

export const empresasRouter = Router()

empresasRouter.use(authenticate, loadActiveUser)
empresasRouter.get('/', requirePermission('usuarios:gestionar'), empresasController.list)
empresasRouter.get('/todas', requirePermission('empresas:gestionar'), empresasController.listTodas)
empresasRouter.post(
  '/',
  requirePermission('empresas:gestionar'),
  validateSchema(createEmpresaSchema),
  empresasController.create
)
empresasRouter.get('/:id', requirePermission('empresas:gestionar'), empresasController.getOne)
empresasRouter.patch(
  '/:id',
  requirePermission('empresas:gestionar'),
  validateSchema(updateEmpresaSchema),
  empresasController.update
)
empresasRouter.delete('/:id', requirePermission('empresas:gestionar'), empresasController.remove)
