import { Pago } from '../../../models/pagos.js'
import { PagoDocumento } from '../../../models/pago_documentos.js'
import { NotFoundError } from '../../../shared/utils/CustomError.js'
import { crearServicioAdjuntos } from './adjuntos.service.js'

const servicio = crearServicioAdjuntos({
  ModeloDocumento: PagoDocumento,
  fkCampo: 'pago_id',
  carpeta: 'pagos',
  estadosSubida: ['borrador', 'procesado'],
  tiposPermitidos: ['pdf', 'xml', 'imagen'],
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
export const eliminarDocumento = (pagoId, documentoId, userId) =>
  servicio.eliminar(pagoId, documentoId, userId)
