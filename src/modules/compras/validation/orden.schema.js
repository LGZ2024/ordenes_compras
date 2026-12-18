import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const fecha = fechaIsoSchema

export const createOrdenSchema = z.object({
  cotizacion_id: idSchema,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  conceptos: z
    .array(
      z.object({
        concepto_cotizacion_id: idSchema,
        // decimal(12,2) en DB: valores con más decimales divergían de los totales
        cantidad: z.number().positive().multipleOf(0.01)
      })
    )
    .min(1)
})

export const createOrdenDirectaSchema = z.object({
  solicitud_id: idSchema,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  conceptos: z
    .array(
      z.object({
        concepto_solicitud_id: idSchema,
        cantidad: z.number().positive().multipleOf(0.01)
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

export const asignarAprobacionesSchema = z.object({
  aprobadores: z
    .array(
      z.object({
        aprobador_id: idSchema,
        nivel: z.number().int().min(1)
      })
    )
    .min(1)
})

export const decidirAprobacionSchema = z
  .object({
    estado: z.enum(['aprobada', 'rechazada']),
    comentario: z.string().trim().min(1).optional()
  })
  .refine((data) => data.estado !== 'rechazada' || Boolean(data.comentario), {
    message: 'El rechazo requiere un comentario'
  })
