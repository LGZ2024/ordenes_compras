import { Router } from 'express'
import { ordenesController } from '../controllers/ordenes.controller.js'
import { ordenDocumentosController } from '../controllers/orden-documentos.controller.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { validateSchema } from '../../../shared/middleware/validateSchema.js'
import {
  createOrdenSchema,
  createOrdenDirectaSchema,
  updateOrdenSchema,
  asignarAprobacionesSchema,
  decidirAprobacionSchema
} from '../validation/orden.schema.js'

export const ordenesRouter = Router()

ordenesRouter.use(authenticate, loadActiveUser)

// Rutas específicas ANTES de /:id (si no, ':id' capturaría estos segmentos)
ordenesRouter.get(
  '/opciones-solicitudes',
  requireAnyPermission(['ordenes:gestionar', 'ordenes:aprobar']),
  ordenesController.opcionesSolicitudes
)
ordenesRouter.get(
  '/aprobadores-opciones',
  requireAnyPermission(['ordenes:gestionar', 'ordenes:aprobar']),
  ordenesController.aprobadoresOpciones
)

ordenesRouter.get(
  '/',
  requireAnyPermission(['ordenes:gestionar', 'ordenes:aprobar']),
  ordenesController.list
)
ordenesRouter.post(
  '/',
  requirePermission('ordenes:gestionar'),
  validateSchema(createOrdenSchema),
  ordenesController.create
)
ordenesRouter.post(
  '/desde-solicitud',
  requirePermission('ordenes:gestionar'),
  validateSchema(createOrdenDirectaSchema),
  ordenesController.createDesdeSolicitud
)
ordenesRouter.get(
  '/:id',
  requireAnyPermission(['ordenes:gestionar', 'ordenes:aprobar']),
  ordenesController.getOne
)
ordenesRouter.get(
  '/:id/pdf',
  requireAnyPermission(['ordenes:gestionar', 'ordenes:aprobar']),
  ordenesController.descargarPdf
)
ordenesRouter.patch(
  '/:id',
  requirePermission('ordenes:gestionar'),
  validateSchema(updateOrdenSchema),
  ordenesController.update
)
ordenesRouter.delete('/:id', requirePermission('ordenes:gestionar'), ordenesController.remove)
ordenesRouter.post(
  '/:id/documentos',
  requirePermission('ordenes:gestionar'),
  ordenDocumentosController.subir
)
ordenesRouter.get(
  '/:id/documentos/:documentoId/descargar',
  requireAnyPermission(['ordenes:gestionar', 'ordenes:aprobar']),
  ordenDocumentosController.descargar
)
ordenesRouter.delete(
  '/:id/documentos/:documentoId',
  requirePermission('ordenes:gestionar'),
  ordenDocumentosController.eliminar
)

// ============ Aprobaciones y transiciones ============
ordenesRouter.put(
  '/:id/aprobadores',
  requirePermission('ordenes:gestionar'),
  validateSchema(asignarAprobacionesSchema),
  ordenesController.asignarAprobadores
)
ordenesRouter.post(
  '/:id/enviar-aprobacion',
  requirePermission('ordenes:gestionar'),
  ordenesController.enviarAprobacion
)
ordenesRouter.post(
  '/:id/aprobaciones/:nivel/decidir',
  requirePermission('ordenes:aprobar'),
  validateSchema(decidirAprobacionSchema),
  ordenesController.decidir
)
ordenesRouter.post('/:id/enviar', requirePermission('ordenes:gestionar'), ordenesController.enviar)
ordenesRouter.post(
  '/:id/completar',
  requirePermission('ordenes:gestionar'),
  ordenesController.completar
)
ordenesRouter.post(
  '/:id/enviar-proveedor',
  requirePermission('ordenes:gestionar'),
  ordenesController.enviarProveedor
)
ordenesRouter.post(
  '/:id/cancelar',
  requirePermission('ordenes:gestionar'),
  ordenesController.cancelar
)
