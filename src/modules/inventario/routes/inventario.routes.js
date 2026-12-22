import { Router } from 'express'
import { inventarioController } from '../controllers/inventario.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  ajusteSchema,
  entradaSchema,
  mermaSchema,
  movimientoDirectoSchema,
  salidaSchema,
  traspasoDirectoSchema
} from '../validation/inventario.schema.js'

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

// Movimientos directos sin solicitud (alternativa operativa a Solicitudes de Inventario)
inventarioRouter.post(
  '/entradas',
  requirePermission('inventario:gestionar'),
  validateSchema(entradaSchema),
  inventarioController.entrada
)
inventarioRouter.post(
  '/mermas',
  requirePermission('inventario:gestionar'),
  validateSchema(mermaSchema),
  inventarioController.merma
)
inventarioRouter.post(
  '/movimientos-directos',
  requirePermission('inventario:gestionar'),
  validateSchema(movimientoDirectoSchema),
  inventarioController.movimientoDirecto
)
inventarioRouter.post(
  '/traspasos-directos',
  requirePermission('inventario:gestionar'),
  validateSchema(traspasoDirectoSchema),
  inventarioController.traspasoDirecto
)
