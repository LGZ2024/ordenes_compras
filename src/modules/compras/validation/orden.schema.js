import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const fecha = fechaIsoSchema

const impuestoDirectoSchema = z
  .object({
    codigo_impuesto: z.string().trim().min(1).max(50),
    tipo_impuesto: z.enum(['traslado', 'retencion']),
    tipo_factor: z.enum(['tasa', 'cuota', 'exento']),
    tasa_cuota: z.number().min(0).nullable().optional()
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

// Orden desde cotización: método/condición/moneda/impuestos se capturan en la orden
// (opcionales en el schema; si no vienen se usan los valores legacy de la cotización).
export const createOrdenSchema = z.object({
  cotizacion_id: idSchema,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  metodo_pago: z.enum(['transferencia', 'deposito', 'contado']).nullable().optional(),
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
        cantidad: z.number().positive().multipleOf(0.01),
        impuestos: z.array(impuestoDirectoSchema).optional()
      })
    )
    .min(1)
})

export const createOrdenDirectaSchema = z.object({
  solicitud_id: idSchema,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  metodo_pago: z.enum(['transferencia', 'deposito', 'contado']),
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
        cantidad: z.number().positive().multipleOf(0.01),
        impuestos: z.array(impuestoDirectoSchema).optional()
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
          cantidad: z.number().positive().multipleOf(0.01)
        })
      )
      .min(1)
      .optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const aprobadoresOpcionesSchema = z.object({
  // query params llegan como string → coerce
  empresa_id: z.coerce.number().int().positive()
})

export const decidirAprobacionSchema = z
  .object({
    estado: z.enum(['aprobada', 'rechazada']),
    comentario: z.string().trim().min(1).optional()
  })
  .refine((data) => data.estado !== 'rechazada' || Boolean(data.comentario), {
    message: 'El rechazo requiere un comentario'
  })
