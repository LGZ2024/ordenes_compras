import { Router } from 'express'
import { cotizacionesController } from '../controllers/cotizaciones.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { createCotizacionSchema, updateCotizacionSchema } from '../validation/cotizacion.schema.js'

export const cotizacionesRouter = Router()

cotizacionesRouter.use(authenticate, loadActiveUser)

cotizacionesRouter.get(
  '/',
  requireAnyPermission(['cotizaciones:gestionar', 'cotizaciones:seleccionar']),
  cotizacionesController.list
)
cotizacionesRouter.post(
  '/',
  requirePermission('cotizaciones:gestionar'),
  validateSchema(createCotizacionSchema),
  cotizacionesController.create
)
cotizacionesRouter.post(
  '/:id/seleccionar',
  requirePermission('cotizaciones:seleccionar'),
  cotizacionesController.seleccionar
)
cotizacionesRouter.post(
  '/:id/rechazar',
  requirePermission('cotizaciones:seleccionar'),
  cotizacionesController.rechazar
)
cotizacionesRouter.post(
  '/:id/nueva-version',
  requirePermission('cotizaciones:gestionar'),
  cotizacionesController.nuevaVersion
)
cotizacionesRouter.post(
  '/:id/recibir',
  requirePermission('cotizaciones:gestionar'),
  cotizacionesController.recibir
)
cotizacionesRouter.get(
  '/:id',
  requireAnyPermission(['cotizaciones:gestionar', 'cotizaciones:seleccionar']),
  cotizacionesController.getOne
)
cotizacionesRouter.patch(
  '/:id',
  requirePermission('cotizaciones:gestionar'),
  validateSchema(updateCotizacionSchema),
  cotizacionesController.update
)
cotizacionesRouter.delete(
  '/:id',
  requirePermission('cotizaciones:gestionar'),
  cotizacionesController.remove
)
