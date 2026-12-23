import { FacturaProveedor } from '../../../models/facturas_proveedor.js'
import { FacturaDocumento } from '../../../models/factura_documentos.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Empresa } from '../../../models/empresas.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { MetodoPagoClaveSat } from '../../../models/metodos_pago_claves_sat.js'
import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { FORMAS_PAGO_SAT } from '../../../shared/utils/documentosArchivo.js'

// El mapeo método de pago -> claves SAT vive en la tabla puente
// metodos_pago_claves_sat (configurable en el catálogo de Métodos de pago).
// Método sin claves configuradas: no se cruza, solo aplican catálogo y 99/PUE.
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { extraerDatosCfdiXml } from '../../../shared/utils/documentosArchivo.js'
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
    const {
      serie,
      folio,
      uuid: uuidXml,
      total,
      subTotal,
      fecha,
      emisorRfc,
      emisorRegimen,
      receptorRfc,
      receptorRegimen,
      formaPago,
      metodoPago,
      invalido,
      duplicado
    } = extraerDatosCfdiXml(buffer)
    if (invalido) {
      throw new ValidationError('El XML no está bien formado')
    }
    if (duplicado) {
      throw new ValidationError(
        'El XML contiene nodos duplicados de comprobante, emisor, receptor o timbre'
      )
    }
    if (!uuidXml) {
      throw new ValidationError('El XML no contiene un UUID CFDI válido')
    }
    if (entidad.uuid_cfdi && uuidXml !== String(entidad.uuid_cfdi).toUpperCase()) {
      throw new ValidationError('El UUID del XML no coincide con el UUID de la factura')
    }
    if (entidad.serie && serie && entidad.serie.trim().toUpperCase() !== serie.toUpperCase()) {
      throw new ValidationError('La serie del XML no coincide con la factura')
    }
    if (entidad.folio && folio && String(entidad.folio).trim() !== folio) {
      throw new ValidationError('El folio del XML no coincide con la factura')
    }
    // El XML debe traer los campos contra los que se contrasta: omitirlos no salta la validación
    if (entidad.serie && !serie) {
      throw new ValidationError('El XML no contiene la serie del comprobante')
    }
    if (entidad.folio && !folio) {
      throw new ValidationError('El XML no contiene el folio del comprobante')
    }
    if (entidad.fecha_emision && !fecha) {
      throw new ValidationError('El XML no contiene la fecha de emisión')
    }
    if (Number.isNaN(total)) {
      throw new ValidationError('El total del XML no es un número válido')
    }
    if (Number.isNaN(subTotal)) {
      throw new ValidationError('El subtotal del XML no es un número válido')
    }
    if (entidad.total != null && total == null) {
      throw new ValidationError('El XML no contiene el total del comprobante')
    }
    if (entidad.subtotal != null && subTotal == null) {
      throw new ValidationError('El XML no contiene el subtotal del comprobante')
    }
    if (
      total != null &&
      entidad.total != null &&
      Math.round(Math.abs(total - Number(entidad.total)) * 100) > 2
    ) {
      throw new ValidationError('El total del XML no coincide con el total de la factura')
    }
    if (
      subTotal != null &&
      entidad.subtotal != null &&
      Math.round(Math.abs(subTotal - Number(entidad.subtotal)) * 100) > 2
    ) {
      throw new ValidationError('El subtotal del XML no coincide con el de la factura')
    }
    const normRfc = (v) => (v ? String(v).trim().toUpperCase() : null)
    if (entidad.proveedor_id || entidad.empresa_id) {
      const [proveedor, empresa] = await Promise.all([
        entidad.proveedor_id
          ? Proveedor.findByPk(entidad.proveedor_id, { attributes: ['rfc'], transaction })
          : null,
        entidad.empresa_id
          ? Empresa.findByPk(entidad.empresa_id, { attributes: ['rfc'], transaction })
          : null
      ])
      if (proveedor?.rfc && !emisorRfc) {
        throw new ValidationError('El XML no contiene el RFC del emisor')
      }
      if (empresa?.rfc && !receptorRfc) {
        throw new ValidationError('El XML no contiene el RFC del receptor')
      }
      if (proveedor?.rfc && emisorRfc && normRfc(proveedor.rfc) !== emisorRfc) {
        throw new ValidationError('El RFC del emisor no coincide con el proveedor de la factura')
      }
      if (empresa?.rfc && receptorRfc && normRfc(empresa.rfc) !== receptorRfc) {
        throw new ValidationError('El RFC del receptor no coincide con la empresa de la factura')
      }
    }
    if (entidad.regimen_fiscal_emisor_id || entidad.regimen_fiscal_receptor_id) {
      const [regEmisor, regReceptor] = await Promise.all([
        entidad.regimen_fiscal_emisor_id
          ? RegimenFiscal.findByPk(entidad.regimen_fiscal_emisor_id, {
              attributes: ['codigo'],
              transaction
            })
          : null,
        entidad.regimen_fiscal_receptor_id
          ? RegimenFiscal.findByPk(entidad.regimen_fiscal_receptor_id, {
              attributes: ['codigo'],
              transaction
            })
          : null
      ])
      if (regEmisor?.codigo && !emisorRegimen) {
        throw new ValidationError('El XML no contiene el régimen fiscal del emisor')
      }
      if (regReceptor?.codigo && !receptorRegimen) {
        throw new ValidationError('El XML no contiene el régimen fiscal del receptor')
      }
      if (regEmisor?.codigo && emisorRegimen && String(regEmisor.codigo).trim() !== emisorRegimen) {
        throw new ValidationError(
          'El régimen fiscal del emisor del XML no coincide con el de la factura'
        )
      }
      if (
        regReceptor?.codigo &&
        receptorRegimen &&
        String(regReceptor.codigo).trim() !== receptorRegimen
      ) {
        throw new ValidationError(
          'El régimen fiscal del receptor del XML no coincide con el de la factura'
        )
      }
    }
    // Forma de pago SAT (c_FormaPago) + consistencia con el método de pago.
    // Regla SAT: la clave 99 (Por definir) solo aplica con PPD; con PUE ya se
    // pagó y debe indicarse cómo. El PAC no lo valida, el SAT lo marca.
    if (!formaPago) {
      throw new ValidationError('El XML no contiene la forma de pago (FormaPago)')
    }
    if (!Object.hasOwn(FORMAS_PAGO_SAT, formaPago)) {
      throw new ValidationError(
        `La forma de pago "${formaPago}" del XML no es una clave SAT válida`
      )
    }
    if (!metodoPago) {
      throw new ValidationError('El XML no contiene el método de pago (MetodoPago)')
    }
    if (!['PUE', 'PPD'].includes(metodoPago)) {
      throw new ValidationError('El método de pago del XML debe ser PUE o PPD')
    }
    if (formaPago === '99' && metodoPago === 'PUE') {
      throw new ValidationError(
        'La forma de pago 99 (Por definir) no es válida con método PUE: si ya te pagaron, indica cómo te pagaron'
      )
    }
    // Con PUE, la clave debe corresponder al método capturado en la orden
    // (la factura no guarda metodo_pago_id: vive en la orden)
    if (formaPago && formaPago !== '99' && metodoPago === 'PUE' && entidad.orden_compra_id) {
      const orden = await OrdenCompra.findByPk(entidad.orden_compra_id, {
        attributes: ['metodo_pago_id'],
        include: [
          {
            model: MetodoPago,
            as: 'metodoPago',
            attributes: ['id', 'nombre'],
            include: [{ model: MetodoPagoClaveSat, as: 'clavesSat', attributes: ['clave_sat'] }]
          }
        ],
        transaction
      })
      const aceptadas = (orden?.metodoPago?.clavesSat || []).map((c) => c.clave_sat)
      if (aceptadas.length && !aceptadas.includes(formaPago)) {
        throw new ValidationError(
          `La forma de pago "${formaPago}" (${FORMAS_PAGO_SAT[formaPago]}) no coincide con el método de pago de la orden: ${orden.metodoPago.nombre}`
        )
      }
    }
    // Fecha de emisión del XML contra la capturada (mismo día)
    if (entidad.fecha_emision && fecha) {
      const fechaEntidad =
        entidad.fecha_emision instanceof Date
          ? entidad.fecha_emision.toISOString().slice(0, 10)
          : String(entidad.fecha_emision).slice(0, 10)
      if (fechaEntidad !== fecha) {
        throw new ValidationError('La fecha de emisión del XML no coincide con la factura')
      }
    }
    let cambio = false
    if (!entidad.uuid_cfdi) {
      entidad.uuid_cfdi = uuidXml
      cambio = true
    }
    if (!entidad.serie && serie) {
      if (serie.length > 20) {
        throw new ValidationError('La serie del XML excede el largo permitido')
      }
      entidad.serie = serie
      cambio = true
    }
    if (!entidad.folio && folio) {
      if (folio.length > 20) {
        throw new ValidationError('El folio del XML excede el largo permitido')
      }
      entidad.folio = folio
      cambio = true
    }
    if (!entidad.fecha_emision && fecha) {
      const [anioF, mesF, diaF] = fecha.split('-').map(Number)
      const fechaReal = new Date(Date.UTC(anioF, mesF - 1, diaF))
      fechaReal.setUTCFullYear(anioF)
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
        fechaReal.getUTCFullYear() !== anioF ||
        fechaReal.getUTCMonth() !== mesF - 1 ||
        fechaReal.getUTCDate() !== diaF
      ) {
        throw new ValidationError('La fecha de emisión del XML no es válida')
      }
      entidad.fecha_emision = fecha
      cambio = true
    }
    if (cambio) {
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
