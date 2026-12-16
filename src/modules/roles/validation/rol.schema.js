import { z } from 'zod'
import { idsSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'

export const createRolSchema = z.object({
  nombre: z.string().trim().min(3).max(100),
  descripcion: z.string().trim().max(1000).optional(),
  activo: z.boolean().optional()
})

export const updateRolSchema = createRolSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const setRolPermisosSchema = z.object({
  permiso_ids: idsSchema
})
