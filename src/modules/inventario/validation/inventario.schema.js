import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'

export const ajusteSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  tipo: z.enum(['ajuste_positivo', 'ajuste_negativo']),
  centro_costo_id: idSchema.nullable().optional(),
  costo_unitario_mxn: z
    .number()
    .min(0)
    .multipleOf(0.0001)
    .max(999999999999.9999)
    .nullable()
    .optional(),
  cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})

export const salidaSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  centro_costo_id: idSchema,
  cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})
