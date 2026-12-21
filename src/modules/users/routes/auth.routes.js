import { Router } from 'express'
import { authController } from '../controllers/auth.controller.js'
import { loginSchema } from '../validation/auth.schema.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { loginLimiter } from '../../../shared/middleware/rateLimit.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'

export const authRouter = Router()

authRouter.post('/login', loginLimiter, validateSchema(loginSchema), authController.login)
authRouter.post('/logout', authenticate, loadActiveUser, authController.logout)
