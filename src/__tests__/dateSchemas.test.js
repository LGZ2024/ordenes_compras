import { describe, expect, it } from '@jest/globals'
import { createCotizacionSchema } from '../modules/compras/validation/cotizacion.schema.js'
import { createOrdenSchema } from '../modules/compras/validation/orden.schema.js'
import { createRecepcionSchema } from '../modules/compras/validation/recepcion.schema.js'
import { createSolicitudSchema } from '../modules/compras/validation/solicitud.schema.js'

describe('purchase chain calendar dates', () => {
  it('rejects impossible YYYY-MM-DD dates in all purchase schemas', () => {
    const impossible = '2026-02-31'
    const conceptoSolicitud = {
      descripcion: 'Producto',
      tipo_concepto: 'producto',
      producto_id: 1,
      servicio_id: null,
      cantidad: 1
    }
    const conceptoCotizacion = {
      tipo_concepto: 'producto',
      producto_id: 1,
      servicio_id: null,
      descripcion: 'Producto',
      cantidad: 1,
      precio_unitario: 1
    }

    expect(
      createSolicitudSchema.safeParse({
        empresa_id: 1,
        centro_costo_id: 1,
        tipo: 'material',
        descripcion: 'Solicitud',
        justificacion: 'Auditoría',
        fecha_solicitud: impossible,
        conceptos: [conceptoSolicitud]
      }).success
    ).toBe(false)
    expect(
      createCotizacionSchema.safeParse({
        solicitud_id: 1,
        proveedor_id: 1,
        fecha_cotizacion: impossible,
        conceptos: [conceptoCotizacion]
      }).success
    ).toBe(false)
    expect(
      createOrdenSchema.safeParse({
        cotizacion_id: 1,
        fecha_orden: impossible,
        conceptos: [{ concepto_cotizacion_id: 1, cantidad: 1 }]
      }).success
    ).toBe(false)
    expect(
      createRecepcionSchema.safeParse({
        orden_compra_id: 1,
        fecha_recepcion: impossible,
        conceptos: [{ concepto_orden_id: 1, cantidad_recibida: 1 }]
      }).success
    ).toBe(false)
  })
})
