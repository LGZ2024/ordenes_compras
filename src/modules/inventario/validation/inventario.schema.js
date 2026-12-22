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

const costoUnitarioSchema = z
  .number()
  .min(0)
  .multipleOf(0.0001)
  .max(999999999999.9999)
  .nullable()
  .optional()

export const entradaSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  costo_unitario_mxn: costoUnitarioSchema,
  cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})

export const mermaSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})

export const traspasoDirectoSchema = z
  .object({
    almacen_origen_id: idSchema,
    almacen_destino_id: idSchema,
    producto_id: idSchema,
    cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
    comentario: z.string().trim().max(500).nullable().optional()
  })
  .refine((d) => d.almacen_origen_id !== d.almacen_destino_id, {
    message: 'El almacén destino debe ser distinto del origen',
    path: ['almacen_destino_id']
  })

export const salidaSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  centro_costo_id: idSchema,
  cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})
