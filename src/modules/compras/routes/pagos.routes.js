import { Router } from 'express'
import { pagosController } from '../controllers/pagos.controller.js'
import { pagoDocumentosController } from '../controllers/pago-documentos.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import { validateQuerySchema } from '../../../shared/middleware/validateQuerySchema.js'
import {
  aplicarPagoSchema,
  cancelarPagoSchema,
  createPagoSchema,
  facturasDisponiblesQuerySchema,
  listPagosQuerySchema,
  updatePagoSchema
} from '../validation/pago.schema.js'

export const pagosRouter = Router()

pagosRouter.use(authenticate, loadActiveUser)

pagosRouter.get(
  '/facturas-disponibles',
  requirePermission('pagos:gestionar'),
  validateQuerySchema(facturasDisponiblesQuerySchema),
  pagosController.disponibles
)
pagosRouter.get(
  '/',
  requirePermission('pagos:gestionar'),
  validateQuerySchema(listPagosQuerySchema),
  pagosController.list
)
pagosRouter.post(
  '/',
  requirePermission('pagos:gestionar'),
  validateSchema(createPagoSchema),
  pagosController.create
)
pagosRouter.get('/:id', requirePermission('pagos:gestionar'), pagosController.getOne)
pagosRouter.patch(
  '/:id',
  requirePermission('pagos:gestionar'),
  validateSchema(updatePagoSchema),
  pagosController.update
)
pagosRouter.post(
  '/:id/aplicar',
  requirePermission('pagos:gestionar'),
  validateSchema(aplicarPagoSchema),
  pagosController.aplicar
)
pagosRouter.delete(
  '/:id/aplicaciones/:aplicacionId',
  requirePermission('pagos:gestionar'),
  pagosController.quitarAplicacion
)
pagosRouter.post('/:id/procesar', requirePermission('pagos:gestionar'), pagosController.procesar)
pagosRouter.post(
  '/:id/enviar-comprobante',
  requirePermission('pagos:gestionar'),
  pagosController.enviarComprobante
)
pagosRouter.post(
  '/:id/documentos',
  requirePermission('pagos:gestionar'),
  pagoDocumentosController.subir
)
pagosRouter.get(
  '/:id/documentos/:documentoId/descargar',
  requirePermission('pagos:gestionar'),
  pagoDocumentosController.descargar
)
pagosRouter.delete(
  '/:id/documentos/:documentoId',
  requirePermission('pagos:gestionar'),
  pagoDocumentosController.eliminar
)
pagosRouter.post(
  '/:id/cancelar',
  requirePermission('pagos:gestionar'),
  validateSchema(cancelarPagoSchema),
  pagosController.cancelar
)
