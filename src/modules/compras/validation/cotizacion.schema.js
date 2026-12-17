import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const withMaxDecimals = (schema, max, label) =>
  schema.refine((value) => Math.abs(value * 10 ** max - Math.round(value * 10 ** max)) < 1e-6, {
    message: `${label} admite máximo ${max} decimales`
  })

const impuestoSchema = z
  .object({
    codigo_impuesto: z.string().trim().min(1).max(10),
    tipo_impuesto: z.enum(['traslado', 'retencion']),
    tipo_factor: z.enum(['tasa', 'cuota', 'exento']),
    tasa_cuota: withMaxDecimals(z.number().min(0), 8, 'tasa_cuota').nullable().optional(),
    base: z.number().min(0)
  })
  .superRefine((impuesto, ctx) => {
    if (impuesto.tipo_factor === 'exento') {
      if (impuesto.tasa_cuota != null) {
        ctx.addIssue({ code: 'custom', message: 'exento no lleva tasa_cuota' })
      }
    } else if (impuesto.tasa_cuota == null) {
      ctx.addIssue({ code: 'custom', message: 'tasa y cuota requieren tasa_cuota' })
    }
  })

const conceptoSchema = z
  .object({
    concepto_solicitud_id: idSchema.nullish(),
    unidad_medida_id: idSchema.nullish(),
    tipo_concepto: z.enum(['producto', 'servicio']),
    producto_id: idSchema.nullish(),
    servicio_id: idSchema.nullish(),
    descripcion: z.string().trim().min(1),
    cantidad: withMaxDecimals(z.number().positive(), 2, 'cantidad'),
    precio_unitario: withMaxDecimals(z.number().min(0), 4, 'precio_unitario'),
    impuestos: z.array(impuestoSchema).optional()
  })
  .refine(
    (concepto) =>
      (concepto.tipo_concepto === 'producto' &&
        concepto.producto_id != null &&
        concepto.servicio_id == null) ||
      (concepto.tipo_concepto === 'servicio' &&
        concepto.servicio_id != null &&
        concepto.producto_id == null),
    { message: 'El renglón debe vincular un producto o un servicio' }
  )

const tipoCambioRequeridoSiMonedaExtranjera = (data, ctx) => {
  if (data.moneda && data.moneda !== 'MXN' && data.tipo_cambio_mxn == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['tipo_cambio_mxn'],
      message: 'tipo_cambio_mxn es requerido para monedas distintas de MXN'
    })
  }
}

export const createCotizacionSchema = z
  .object({
    solicitud_id: idSchema,
    proveedor_id: idSchema,
    numero_cotizacion: z.string().trim().min(1).max(50).nullable().optional(),
    fecha_cotizacion: fechaIsoSchema,
    fecha_vigencia: fechaIsoSchema.nullable().optional(),
    dias_entrega: z.number().int().min(0).nullable().optional(),
    condicion_pago_id: idSchema.nullish(),
    moneda: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    tipo_cambio_mxn: z.number().gt(0).nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1)
  })
  .superRefine(tipoCambioRequeridoSiMonedaExtranjera)

export const updateCotizacionSchema = z
  .object({
    numero_cotizacion: z.string().trim().min(1).max(50).nullable().optional(),
    fecha_cotizacion: fechaIsoSchema.nullable().optional(),
    fecha_vigencia: fechaIsoSchema.nullable().optional(),
    dias_entrega: z.number().int().min(0).nullable().optional(),
    condicion_pago_id: idSchema.nullish(),
    moneda: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    tipo_cambio_mxn: z.number().gt(0).nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1).optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
  .superRefine(tipoCambioRequeridoSiMonedaExtranjera)
