import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'

export const accionSchema = z.object({
  modulo_id: idSchema,
  accion_id: idSchema
})

export const createPermisoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(/^[a-z][a-z0-9_-]*:[a-z][a-z0-9_-]*$/),
  descripcion: z.string().trim().max(1000).optional(),
  acciones: z.array(accionSchema).optional()
})

export const updatePermisoSchema = createPermisoSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const setPermisoAccionesSchema = z.object({
  acciones: z.array(accionSchema)
})
