import { Router } from 'express'
import { empresasController } from '../controllers/empresas.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'

export const empresasRouter = Router()

empresasRouter.use(authenticate, loadActiveUser)
empresasRouter.get('/', requirePermission('usuarios:gestionar'), empresasController.list)
