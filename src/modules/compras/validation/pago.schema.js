import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const metodoSchema = z.enum(['transferencia', 'cheque', 'efectivo', 'tarjeta', 'otro'])
const montoSchema = z.number().positive().max(999999999999.9999)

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
  metodo: metodoSchema,
  referencia_bancaria: z.string().trim().max(100).nullable().optional()
})

export const updatePagoSchema = z
  .object({
    fecha_pago: fechaIsoSchema.optional(),
    monto: montoSchema.optional(),
    metodo: metodoSchema.optional(),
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
