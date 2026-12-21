import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from './common.schema.js'
import { aMayusculas, capitalizar } from '../../../shared/validation/normalizaTexto.js'

export const createEmpresaSchema = z.object({
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(150)),
  razon_social: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().max(200))
    .nullable()
    .optional(),
  rfc: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/, 'El RFC no tiene formato válido'))
    .nullable()
    .optional(),
  regimen_fiscal_id: idSchema.nullable().optional(),
  activo: z.boolean().optional()
})

export const updateEmpresaSchema = createEmpresaSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
