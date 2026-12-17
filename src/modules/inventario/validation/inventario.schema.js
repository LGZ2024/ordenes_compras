import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'

export const ajusteSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  tipo: z.enum(['ajuste_positivo', 'ajuste_negativo']),
  cantidad: z.number().positive().max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})
