import { Router } from 'express'
import { authRouter } from './auth.routes.js'
import { usuariosRouter } from './usuarios.routes.js'

export const usuariosModuleRouter = Router()

usuariosModuleRouter.use('/', authRouter)
usuariosModuleRouter.use('/', usuariosRouter)
