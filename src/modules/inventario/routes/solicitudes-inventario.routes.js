import { Router } from 'express'
import { solicitudesInventarioController } from '../controllers/solicitudes-inventario.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  cancelarSolicitudInventarioSchema,
  cantidadesDetalleSchema,
  createSolicitudInventarioSchema,
  rechazarSolicitudInventarioSchema
} from '../validation/solicitud-inventario.schema.js'

export const solicitudesInventarioRouter = Router()

const verSolicitudes = requireAnyPermission(['inventario:solicitar', 'inventario:gestionar'])

solicitudesInventarioRouter.use(authenticate, loadActiveUser)
solicitudesInventarioRouter.get('/', verSolicitudes, solicitudesInventarioController.list)
solicitudesInventarioRouter.get('/:id', verSolicitudes, solicitudesInventarioController.getOne)
solicitudesInventarioRouter.post(
  '/',
  requirePermission('inventario:solicitar'),
  validateSchema(createSolicitudInventarioSchema),
  solicitudesInventarioController.create
)
solicitudesInventarioRouter.post(
  '/:id/aprobar',
  requirePermission('inventario:gestionar'),
  solicitudesInventarioController.aprobar
)
solicitudesInventarioRouter.post(
  '/:id/rechazar',
  requirePermission('inventario:gestionar'),
  validateSchema(rechazarSolicitudInventarioSchema),
  solicitudesInventarioController.rechazar
)
solicitudesInventarioRouter.post(
  '/:id/despachar',
  requirePermission('inventario:gestionar'),
  validateSchema(cantidadesDetalleSchema),
  solicitudesInventarioController.despachar
)
solicitudesInventarioRouter.post(
  '/:id/recibir',
  requirePermission('inventario:gestionar'),
  validateSchema(cantidadesDetalleSchema),
  solicitudesInventarioController.recibir
)
solicitudesInventarioRouter.post(
  '/:id/cancelar',
  requirePermission('inventario:gestionar'),
  validateSchema(cancelarSolicitudInventarioSchema),
  solicitudesInventarioController.cancelar
)
