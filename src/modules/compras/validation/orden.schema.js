import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const fecha = fechaIsoSchema

const withMaxDecimals = (schema, max, label) =>
  schema.refine((value) => Math.abs(value * 10 ** max - Math.round(value * 10 ** max)) < 1e-6, {
    message: `${label} admite máximo ${max} decimales`
  })

const impuestoDirectoSchema = z
  .object({
    codigo_impuesto: z.string().trim().min(1).max(10),
    tipo_impuesto: z.enum(['traslado', 'retencion']),
    tipo_factor: z.enum(['tasa', 'cuota', 'exento']),
    tasa_cuota: withMaxDecimals(z.number().min(0).max(1000), 8, 'tasa_cuota').nullable().optional()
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

// Sin filas duplicadas (codigo, tipo, factor) dentro del mismo concepto
const impuestosSinDuplicados = (impuestos) => {
  if (!impuestos) return true
  const claves = new Set()
  for (const imp of impuestos) {
    const clave = `${imp.codigo_impuesto}|${imp.tipo_impuesto}|${imp.tipo_factor}`
    if (claves.has(clave)) return false
    claves.add(clave)
  }
  return true
}

const impuestosOrdenSchema = z
  .array(impuestoDirectoSchema)
  .refine(impuestosSinDuplicados, {
    message: 'No se pueden repetir impuestos con el mismo código, tipo y factor en un concepto'
  })
  .optional()

// Orden desde cotización: método/condición/moneda/impuestos se capturan en la orden.
// El método de pago es obligatorio en ambas vías (la orden lo porta, sin fallback a solicitud).
export const createOrdenSchema = z.object({
  cotizacion_id: idSchema,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  metodo_pago_id: idSchema,
  condicion_pago_id: idSchema.nullable().optional(),
  moneda: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{3}$/, 'La moneda debe ser de 3 letras'))
    .nullable()
    .optional(),
  conceptos: z
    .array(
      z.object({
        concepto_cotizacion_id: idSchema,
        // decimal(12,2) en DB: valores con más decimales divergían de los totales
        cantidad: z.number().positive().max(9999999999.99).multipleOf(0.01),
        impuestos: impuestosOrdenSchema
      })
    )
    .min(1)
})

export const createOrdenDirectaSchema = z.object({
  solicitud_id: idSchema,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  metodo_pago_id: idSchema,
  condicion_pago_id: idSchema,
  moneda: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{3}$/, 'La moneda debe ser de 3 letras')),
  conceptos: z
    .array(
      z.object({
        concepto_solicitud_id: idSchema,
        cantidad: z.number().positive().max(9999999999.99).multipleOf(0.01),
        impuestos: impuestosOrdenSchema
      })
    )
    .min(1)
    .optional()
})

export const updateOrdenSchema = z
  .object({
    fecha_orden: fecha.optional(),
    fecha_entrega: fecha.nullable().optional(),
    conceptos: z
      .array(
        z.object({
          concepto_cotizacion_id: idSchema,
          cantidad: z.number().positive().max(9999999999.99).multipleOf(0.01),
          impuestos: impuestosOrdenSchema
        })
      )
      .min(1)
      .optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const decidirAprobacionSchema = z
  .object({
    estado: z.enum(['aprobada', 'rechazada']),
    comentario: z.string().trim().min(1).optional()
  })
  .refine((data) => data.estado !== 'rechazada' || Boolean(data.comentario), {
    message: 'El rechazo requiere un comentario'
  })
