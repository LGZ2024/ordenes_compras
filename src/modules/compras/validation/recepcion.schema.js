import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const cantidad = z.number().min(0).max(9999999999.99).multipleOf(0.01)

const conceptoRecepcionInput = z.object({
  concepto_orden_id: idSchema,
  cantidad_recibida: cantidad,
  cantidad_rechazada: cantidad.optional().default(0),
  observaciones: z.string().trim().nullable().optional()
})

// El cliente NUNCA envía estado: el servicio lo recalcula (spec)
export const createRecepcionSchema = z.object({
  orden_compra_id: idSchema,
  fecha_recepcion: fechaIsoSchema,
  observaciones: z.string().trim().nullable().optional(),
  conceptos: z.array(conceptoRecepcionInput).min(1)
})

export const updateRecepcionSchema = z
  .object({
    observaciones: z.string().trim().nullable().optional(),
    conceptos: z.array(conceptoRecepcionInput).min(1).optional()
  })
  .refine((data) => data.observaciones !== undefined || data.conceptos !== undefined, {
    message: 'Debe enviar observaciones o conceptos para actualizar'
  })
