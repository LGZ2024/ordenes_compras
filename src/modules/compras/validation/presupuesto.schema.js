import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'

export const createPresupuestoSchema = z.object({
  empresa_id: idSchema,
  centro_costo_id: idSchema,
  anio: z.number().int().min(2000).max(2147483647),
  mes: z.number().int().min(0).max(12),
  monto_asignado: z.number().min(0).max(999999999999.99)
})

export const updatePresupuestoSchema = z
  .object({
    monto_asignado: z.number().min(0).max(999999999999.99).optional(),
    activo: z.boolean().optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
