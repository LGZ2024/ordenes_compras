import {
  approveFactura,
  cancelFactura,
  cerrarFacturacionOrden,
  createFactura,
  getFactura,
  listFacturas,
  opcionesOrdenes,
  rejectFactura,
  sendFactura,
  updateFactura
} from '../services/facturas.service.js'
import { created, paginated, success, updated } from '../../../shared/utils/response.js'
import { Permiso } from '../../../models/permisos.js'
import { Rol } from '../../../models/roles.js'

const tienePermisoAprobar = async (rolId) =>
  !!(await Permiso.findOne({
    where: { nombre: 'facturas:aprobar' },
    include: [
      {
        model: Rol,
        as: 'roles',
        where: { id: rolId },
        through: { attributes: [] },
        required: true
      }
    ]
  }))

export const facturasController = {
  async opcionesOrdenes(req, res) {
    return success(res, await opcionesOrdenes(req.currentUser.id))
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listFacturas(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getFactura(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createFactura(req.body, req.currentUser.id),
      'Factura creada exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateFactura(req.params.id, req.body, req.currentUser.id),
      'Factura actualizada correctamente'
    )
  },

  async send(req, res) {
    return success(res, await sendFactura(req.params.id, req.currentUser.id))
  },

  async approve(req, res) {
    return success(
      res,
      await approveFactura(
        req.params.id,
        req.currentUser.id,
        await tienePermisoAprobar(req.currentUser.rol_id)
      )
    )
  },

  async reject(req, res) {
    return success(
      res,
      await rejectFactura(
        req.params.id,
        req.currentUser.id,
        req.body.motivo,
        await tienePermisoAprobar(req.currentUser.rol_id)
      )
    )
  },

  async cancel(req, res) {
    return success(res, await cancelFactura(req.params.id, req.currentUser.id, req.body.motivo))
  },

  async cerrarFacturacion(req, res) {
    return success(res, await cerrarFacturacionOrden(req.params.ordenId, req.currentUser.id))
  }
}
