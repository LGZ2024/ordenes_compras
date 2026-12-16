import { Router } from 'express'
import { solicitudesController } from '../controllers/solicitudes.controller.js'
import { cotizacionesController } from '../controllers/cotizaciones.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createSolicitudSchema,
  distribucionesSchema,
  rechazarSchema,
  updateSolicitudSchema
} from '../validation/solicitud.schema.js'

export const solicitudesRouter = Router()

solicitudesRouter.use(authenticate, loadActiveUser)

solicitudesRouter.get(
  '/opciones',
  requireAnyPermission(['cotizaciones:gestionar', 'solicitudes:gestionar']),
  cotizacionesController.solicitudesOpciones
)
solicitudesRouter.get(
  '/',
  requireAnyPermission(['solicitudes:gestionar', 'solicitudes:aprobar']),
  solicitudesController.list
)
solicitudesRouter.post(
  '/',
  requirePermission('solicitudes:gestionar'),
  validateSchema(createSolicitudSchema),
  solicitudesController.create
)
solicitudesRouter.post(
  '/:id/aprobar',
  requirePermission('solicitudes:aprobar'),
  solicitudesController.aprobar
)
solicitudesRouter.post(
  '/:id/rechazar',
  requirePermission('solicitudes:aprobar'),
  validateSchema(rechazarSchema),
  solicitudesController.rechazar
)
solicitudesRouter.get(
  '/:id',
  requireAnyPermission(['solicitudes:gestionar', 'solicitudes:aprobar']),
  solicitudesController.getOne
)
solicitudesRouter.patch(
  '/:id',
  requirePermission('solicitudes:gestionar'),
  validateSchema(updateSolicitudSchema),
  solicitudesController.update
)
solicitudesRouter.put(
  '/:id/distribuciones',
  requirePermission('solicitudes:gestionar'),
  validateSchema(distribucionesSchema),
  solicitudesController.distribuciones
)
solicitudesRouter.delete(
  '/:id',
  requirePermission('solicitudes:gestionar'),
  solicitudesController.remove
)
