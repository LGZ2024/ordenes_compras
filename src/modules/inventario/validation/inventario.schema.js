import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'

export const ajusteSchema = z
  .object({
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
  .superRefine((data, ctx) => {
    if (data.tipo === 'ajuste_positivo' && data.centro_costo_id != null) {
      ctx.addIssue({
        code: 'custom',
        path: ['centro_costo_id'],
        message: 'El ajuste positivo no lleva centro de costo'
      })
    }
    if (data.tipo === 'ajuste_negativo' && data.costo_unitario_mxn != null) {
      ctx.addIssue({
        code: 'custom',
        path: ['costo_unitario_mxn'],
        message: 'El ajuste negativo no lleva costo unitario'
      })
    }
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

export const movimientoDirectoSchema = z
  .object({
    tipo: z.enum(['entrada', 'salida', 'merma', 'ajuste_positivo', 'ajuste_negativo', 'traspaso']),
    almacen_origen_id: idSchema,
    almacen_destino_id: idSchema.nullable().optional(),
    centro_costo_id: idSchema.nullable().optional(),
    comentario: z.string().trim().max(500).nullable().optional(),
    detalles: z
      .array(
        z.object({
          producto_id: idSchema,
          cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
          costo_unitario_mxn: costoUnitarioSchema
        })
      )
      .min(1)
      .max(500)
  })
  .superRefine((data, ctx) => {
    if (data.tipo === 'traspaso') {
      if (data.almacen_destino_id == null) {
        ctx.addIssue({
          code: 'custom',
          path: ['almacen_destino_id'],
          message: 'El traspaso requiere un almacén destino'
        })
      } else if (data.almacen_destino_id === data.almacen_origen_id) {
        ctx.addIssue({
          code: 'custom',
          path: ['almacen_destino_id'],
          message: 'El almacén destino debe ser distinto del origen'
        })
      }
    } else if (data.almacen_destino_id != null) {
      ctx.addIssue({
        code: 'custom',
        path: ['almacen_destino_id'],
        message: 'El almacén destino solo aplica en traspasos'
      })
    }
    if (data.tipo === 'salida' && data.centro_costo_id == null) {
      ctx.addIssue({
        code: 'custom',
        path: ['centro_costo_id'],
        message: 'La salida requiere un centro de costo'
      })
    } else if (data.tipo !== 'salida' && data.centro_costo_id != null) {
      ctx.addIssue({
        code: 'custom',
        path: ['centro_costo_id'],
        message: 'El centro de costo solo aplica en salidas'
      })
    }
    if (data.tipo !== 'entrada' && data.tipo !== 'ajuste_positivo') {
      ;(data.detalles || []).forEach((detalle, index) => {
        if (detalle.costo_unitario_mxn != null) {
          ctx.addIssue({
            code: 'custom',
            path: ['detalles', index, 'costo_unitario_mxn'],
            message: 'El costo unitario solo aplica en entradas y ajustes positivos'
          })
        }
      })
    }
  })

export const salidaSchema = z.object({
  almacen_id: idSchema,
  producto_id: idSchema,
  centro_costo_id: idSchema,
  cantidad: z.number().positive().multipleOf(0.01).max(999999999999.99),
  comentario: z.string().trim().max(500).nullable().optional()
})
