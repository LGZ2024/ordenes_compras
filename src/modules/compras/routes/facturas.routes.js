import { Router } from 'express'
import { facturasController } from '../controllers/facturas.controller.js'
import { facturaDocumentosController } from '../controllers/factura-documentos.controller.js'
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
facturasRouter.post(
  '/:id/documentos',
  requirePermission('facturas:gestionar'),
  facturaDocumentosController.subir
)
facturasRouter.get(
  '/:id/documentos/:documentoId/descargar',
  requireAnyPermission(['facturas:gestionar', 'facturas:aprobar']),
  facturaDocumentosController.descargar
)
facturasRouter.delete(
  '/:id/documentos/:documentoId',
  requirePermission('facturas:gestionar'),
  facturaDocumentosController.eliminar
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
  requireAnyPermission(['facturas:aprobar', 'facturas:gestionar']),
  facturasController.approve
)
facturasRouter.post(
  '/:id/rechazar',
  requireAnyPermission(['facturas:aprobar', 'facturas:gestionar']),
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
