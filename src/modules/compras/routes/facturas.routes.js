import { Router } from 'express'
import { facturasController } from '../controllers/facturas.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createFacturaSchema,
  motivoSchema,
  updateFacturaSchema
} from '../validation/factura.schema.mjs'

export const facturasRouter = Router()

facturasRouter.use(authenticate, loadActiveUser)

facturasRouter.get(
  '/opciones-ordenes',
  requireAnyPermission(['facturas:gestionar', 'facturas:aprobar']),
  facturasController.opcionesOrdenes
)
facturasRouter.get(
  '/',
  requireAnyPermission(['facturas:gestionar', 'facturas:aprobar']),
  facturasController.list
)
facturasRouter.post(
  '/',
  requirePermission('facturas:gestionar'),
  validateSchema(createFacturaSchema),
  facturasController.create
)
facturasRouter.get(
  '/:id',
  requireAnyPermission(['facturas:gestionar', 'facturas:aprobar']),
  facturasController.getOne
)
facturasRouter.patch(
  '/:id',
  requirePermission('facturas:gestionar'),
  validateSchema(updateFacturaSchema),
  facturasController.update
)
facturasRouter.post('/:id/enviar', requirePermission('facturas:gestionar'), facturasController.send)
facturasRouter.post(
  '/:id/aprobar',
  requirePermission('facturas:aprobar'),
  facturasController.approve
)
facturasRouter.post(
  '/:id/rechazar',
  requirePermission('facturas:aprobar'),
  validateSchema(motivoSchema),
  facturasController.reject
)
facturasRouter.post(
  '/:id/cancelar',
  requirePermission('facturas:gestionar'),
  validateSchema(motivoSchema),
  facturasController.cancel
)
facturasRouter.post(
  '/ordenes/:ordenId/cerrar-facturacion',
  requirePermission('facturas:gestionar'),
  facturasController.cerrarFacturacion
)
