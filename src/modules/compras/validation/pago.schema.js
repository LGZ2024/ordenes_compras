import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const montoSchema = z.number().positive().max(9999999999.9999)

export const createPagoSchema = z.object({
  empresa_id: idSchema,
  proveedor_id: idSchema,
  fecha_pago: fechaIsoSchema,
  monto: montoSchema,
  moneda: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/)
    .optional(),
  tipo_cambio_mxn: z.number().positive().nullable().optional(),
  metodo_pago_id: idSchema,
  referencia_bancaria: z.string().trim().max(100).nullable().optional()
})

export const updatePagoSchema = z
  .object({
    fecha_pago: fechaIsoSchema.optional(),
    monto: montoSchema.optional(),
    metodo_pago_id: idSchema.optional(),
    referencia_bancaria: z.string().trim().max(100).nullable().optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const aplicarPagoSchema = z.object({
  factura_id: z.string().uuid(),
  monto_aplicado: montoSchema
})

export const cancelarPagoSchema = z.object({
  motivo_cancelacion: z.string().trim().min(1).max(500)
})

// Query params llegan como string → coerce a enteros positivos
const idQuerySchema = z.coerce.number().int().positive()

export const listPagosQuerySchema = z.object({
  page: idQuerySchema.optional(),
  limit: z.coerce.number().int().positive().max(500).optional(),
  empresa_id: idQuerySchema.optional(),
  proveedor_id: idQuerySchema.optional(),
  estado: z.enum(['borrador', 'procesado', 'cancelado']).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.string().trim().max(50).optional()
})

export const facturasDisponiblesQuerySchema = z.object({
  empresa_id: idQuerySchema.optional(),
  proveedor_id: idQuerySchema.optional(),
  moneda: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => /^[A-Z]{3}$/.test(v), { message: 'Moneda inválida' })
    .optional(),
  factura_id: z.string().uuid().optional(),
  limit: z.coerce.number().int().positive().max(500).optional(),
  search: z.string().trim().max(100).optional()
})
