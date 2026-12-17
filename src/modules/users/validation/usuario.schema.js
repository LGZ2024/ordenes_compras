import { z } from 'zod'
import { idSchema, idsSchema, requireAtLeastOneKey } from './common.schema.js'

const correoSchema = z
  .string()
  .trim()
  .max(150)
  .refine((value) => value === '' || z.string().email().safeParse(value).success, {
    message: 'Correo inválido'
  })
  .nullable()
  .optional()
  .transform((value) => (value === '' ? null : value))

export const createUsuarioSchema = z.object({
  nombre_completo: z.string().trim().min(3).max(150),
  correo: correoSchema,
  departamento: z.string().trim().max(100).optional(),
  rol_id: idSchema,
  usuario: z
    .string()
    .trim()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/),
  password: z.string().min(8).max(72),
  activo: z.boolean().optional(),
  empresa_ids: idsSchema.optional()
})

export const updateUsuarioSchema = createUsuarioSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const resetPasswordSchema = z.object({
  password: z.string().min(8).max(72)
})

export const setUsuarioEmpresasSchema = z.object({
  empresa_ids: idsSchema
})
