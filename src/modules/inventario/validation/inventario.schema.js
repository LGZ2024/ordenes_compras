import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'

export const ajusteSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  tipo: z.enum(['ajuste_positivo', 'ajuste_negativo']),
  centro_costo_id: idSchema.nullable().optional(),
  cantidad: z.number().positive().max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})

export const salidaSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  centro_costo_id: idSchema,
  cantidad: z.number().positive().max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})
