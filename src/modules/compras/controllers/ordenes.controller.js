import {
  asignarAprobaciones,
  cancelarOrden,
  completarOrden,
  createOrden,
  createOrdenDesdeSolicitudDirecta,
  decidirAprobacion,
  deleteOrden,
  enviarAprobacion,
  enviarOrden,
  enviarOrdenProveedor,
  getOrden,
  getOrdenPdf,
  listOrdenes,
  ordenesAprobadoresOpciones,
  ordenesOpcionesSolicitudes,
  updateOrden
} from '../services/ordenes.service.js'
import { aprobadoresOpcionesSchema } from '../validation/orden.schema.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const ordenesController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listOrdenes(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getOrden(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createOrden(req.body, req.currentUser.id),
      'Orden creada exitosamente'
    )
  },

  async createDesdeSolicitud(req, res) {
    return created(
      res,
      await createOrdenDesdeSolicitudDirecta(req.body, req.currentUser.id),
      'Orden creada exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateOrden(req.params.id, req.body, req.currentUser.id),
      'Orden actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deleteOrden(req.params.id, req.currentUser.id)
    return removed(res, 'Orden eliminada correctamente')
  },

  async asignarAprobadores(req, res) {
    return updated(
      res,
      await asignarAprobaciones(req.params.id, req.body, req.currentUser.id),
      'Aprobadores asignados'
    )
  },

  async enviarAprobacion(req, res) {
    return updated(
      res,
      await enviarAprobacion(req.params.id, req.currentUser.id),
      'Orden enviada a aprobacion'
    )
  },

  async decidir(req, res) {
    return updated(
      res,
      await decidirAprobacion(
        req.params.id,
        Number(req.params.nivel),
        req.body,
        req.currentUser.id
      ),
      'Decision registrada'
    )
  },

  async enviar(req, res) {
    return updated(res, await enviarOrden(req.params.id, req.currentUser.id), 'Orden enviada')
  },

  async completar(req, res) {
    return updated(res, await completarOrden(req.params.id, req.currentUser.id), 'Orden completada')
  },

  async enviarProveedor(req, res) {
    return updated(
      res,
      await enviarOrdenProveedor(req.params.id, req.currentUser.id),
      'Correo enviado al proveedor'
    )
  },

  async descargarPdf(req, res) {
    const { folio, pdf } = await getOrdenPdf(req.params.id, req.currentUser.id)
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="OrdenCompra-${folio}.pdf"`)
    return res.status(200).send(pdf)
  },

  async cancelar(req, res) {
    return updated(res, await cancelarOrden(req.params.id, req.currentUser.id), 'Orden cancelada')
  },

  async opcionesSolicitudes(req, res) {
    return success(res, await ordenesOpcionesSolicitudes(req.currentUser.id))
  },

  async aprobadoresOpciones(req, res) {
    const parsed = aprobadoresOpcionesSchema.safeParse(req.query)
    if (!parsed.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.issues.map((issue) => ({
          field: issue.path?.join('.'),
          message: issue.message
        }))
      })
    }
    return success(
      res,
      await ordenesAprobadoresOpciones(parsed.data.empresa_id, req.currentUser.id)
    )
  }
}
