import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'

export const createPresupuestoSchema = z
  .object({
    empresa_id: idSchema,
    centro_costo_id: idSchema.optional(),
    centro_costo_ids: z.array(idSchema).min(1).optional(),
    grupo: z.string().trim().max(50).optional(),
    anio: z.number().int().min(2000).max(2147483647),
    mes: z.number().int().min(0).max(12),
    monto_asignado: z.number().min(0).max(9999999999.9999)
  })
  .refine((data) => data.centro_costo_id !== undefined || data.centro_costo_ids !== undefined, {
    message: 'Debe indicar un centro de costo o una lista de centros',
    path: ['centro_costo_id']
  })
  .refine((data) => !(data.centro_costo_id !== undefined && data.centro_costo_ids !== undefined), {
    message: 'Indica solo centro_costo_id o centro_costo_ids, no ambos',
    path: ['centro_costo_id']
  })

export const updatePresupuestoSchema = z
  .object({
    monto_asignado: z.number().min(0).max(9999999999.9999).optional(),
    grupo: z.string().trim().max(50).optional(),
    activo: z.boolean().optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
