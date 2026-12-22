import { Pago } from '../../../models/pagos.js'
import { PagoDocumento } from '../../../models/pago_documentos.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { NotFoundError } from '../../../shared/utils/CustomError.js'
import { crearServicioAdjuntos } from './adjuntos.service.js'

const servicio = crearServicioAdjuntos({
  ModeloDocumento: PagoDocumento,
  fkCampo: 'pago_id',
  carpeta: 'pagos',
  estadosSubida: ['borrador', 'procesado'],
  estadosEliminacion: ['borrador', 'procesado'],
  tiposPermitidos: ['pdf', 'xml', 'imagen'],
  // Borrado en procesado queda en el historial del pago (motivo obligatorio)
  alEliminar: async (transaction, pago, documento, userId, motivo) => {
    await HistorialEstado.create(
      {
        entidad: 'pago',
        entidad_id: pago.id,
        estado_anterior: pago.estado,
        estado_nuevo: pago.estado,
        usuario_id: userId,
        comentario: `Comprobante ${documento.nombre_original} eliminado en estado ${pago.estado}: ${motivo}`
      },
      { transaction }
    )
  },
  cargar: async (transaction, id, lock) => {
    const pago = await Pago.findByPk(id, {
      transaction,
      ...(lock ? { lock: transaction.LOCK.UPDATE } : {})
    })
    if (!pago) throw new NotFoundError('Pago no encontrado', { id })
    return { entidad: pago, empresaId: pago.empresa_id }
  }
})

export const subirDocumento = (pagoId, archivo, userId) => servicio.subir(pagoId, archivo, userId)
export const obtenerDescarga = (pagoId, documentoId, userId) =>
  servicio.descargar(pagoId, documentoId, userId)
export const eliminarDocumento = (pagoId, documentoId, userId, opciones) =>
  servicio.eliminar(pagoId, documentoId, userId, opciones)
