import { FacturaProveedor } from '../../../models/facturas_proveedor.js'
import { FacturaDocumento } from '../../../models/factura_documentos.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { extraerUuidXml } from '../../../shared/utils/documentosArchivo.js'
import { crearServicioAdjuntos } from './adjuntos.service.js'

const servicio = crearServicioAdjuntos({
  ModeloDocumento: FacturaDocumento,
  fkCampo: 'factura_id',
  carpeta: 'facturas',
  estadosSubida: ['borrador', 'pendiente_revision', 'aprobada'],
  cargar: async (transaction, id, lock) => {
    const factura = await FacturaProveedor.findByPk(id, {
      transaction,
      ...(lock ? { lock: transaction.LOCK.UPDATE } : {})
    })
    if (!factura) throw new NotFoundError('Factura no encontrada', { id })
    return { entidad: factura, empresaId: factura.empresa_id }
  },
  validarXml: async ({ entidad, buffer }, transaction) => {
    const uuidXml = extraerUuidXml(buffer)
    if (!uuidXml) {
      throw new ValidationError('El XML no contiene un UUID CFDI válido')
    }
    if (entidad.uuid_cfdi && uuidXml !== String(entidad.uuid_cfdi).toUpperCase()) {
      throw new ValidationError('El UUID del XML no coincide con el UUID de la factura')
    }
    if (!entidad.uuid_cfdi) {
      entidad.uuid_cfdi = uuidXml
      entidad.updated_at = new Date()
      await entidad.save({ transaction })
    }
  }
})

export const subirDocumento = (facturaId, archivo, userId) =>
  servicio.subir(facturaId, archivo, userId)
export const obtenerDescarga = (facturaId, documentoId, userId) =>
  servicio.descargar(facturaId, documentoId, userId)
export const eliminarDocumento = (facturaId, documentoId, userId) =>
  servicio.eliminar(facturaId, documentoId, userId)
