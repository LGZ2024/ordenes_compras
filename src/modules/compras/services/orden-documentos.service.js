import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { OrdenDocumento } from '../../../models/orden_documentos.js'
import { NotFoundError } from '../../../shared/utils/CustomError.js'
import { crearServicioAdjuntos } from './adjuntos.service.js'

const servicio = crearServicioAdjuntos({
  ModeloDocumento: OrdenDocumento,
  fkCampo: 'orden_compra_id',
  carpeta: 'ordenes',
  estadosSubida: ['borrador', 'pendiente_aprobacion', 'generada', 'enviada', 'completada'],
  tiposPermitidos: ['pdf', 'xml', 'imagen'],
  cargar: async (transaction, id, lock) => {
    const orden = await OrdenCompra.findByPk(id, {
      include: [{ model: SolicitudCompra, as: 'solicitud', attributes: ['id', 'empresa_id'] }],
      transaction,
      ...(lock ? { lock: transaction.LOCK.UPDATE } : {})
    })
    if (!orden) throw new NotFoundError('Orden no encontrada', { id })
    return { entidad: orden, empresaId: orden.solicitud.empresa_id }
  }
})

export const subirDocumento = (ordenId, archivo, userId) => servicio.subir(ordenId, archivo, userId)
export const obtenerDescarga = (ordenId, documentoId, userId) =>
  servicio.descargar(ordenId, documentoId, userId)
export const eliminarDocumento = (ordenId, documentoId, userId) =>
  servicio.eliminar(ordenId, documentoId, userId)
