import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const conceptoOrdenId = idSchema
const monto = z.number().min(0).max(9999999999.9999)

const impuestoDetalleInput = z
  .object({
    concepto_orden_impuesto_id: idSchema.optional().nullable(),
    tipo_impuesto: z.string().trim().min(1).max(50),
    tipo_factor: z.enum(['tasa', 'cuota', 'exento']).optional(),
    naturaleza: z.enum(['traslado', 'retencion']).optional().default('traslado'),
    tasa_o_cuota: monto,
    exento: z.boolean().optional().default(false),
    importe: monto.optional()
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.exento && value.tasa_o_cuota !== 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['tasa_o_cuota'],
        message: 'tasa_o_cuota debe ser 0 cuando exento es true'
      })
    }
    if (!value.exento && !(value.tasa_o_cuota > 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['tasa_o_cuota'],
        message: 'tasa_o_cuota debe ser mayor a 0 cuando exento es false'
      })
    }
  })

const conceptoInput = z
  .object({
    concepto_orden_id: conceptoOrdenId,
    cantidad: z.number().positive('cantidad debe ser > 0').max(9999999999.9999).multipleOf(0.0001),
    precio_unitario: z
      .number()
      .positive('precio_unitario debe ser > 0')
      .max(9999999999.9999)
      .multipleOf(0.0001),
    impuestosDetalle: z.array(impuestoDetalleInput).optional().default([])
  })
  .strict()

const fechaVencimientoMayor = (data) => data.fecha_vencimiento >= data.fecha_emision

export const createFacturaSchema = z
  .object({
    empresa_id: idSchema,
    proveedor_id: idSchema,
    orden_compra_id: idSchema,
    serie: z.string().trim().min(1, 'serie es obligatorio').max(20, 'serie máximo 20 caracteres'),
    folio: z.string().trim().min(1, 'folio es obligatorio').max(20, 'folio máximo 20 caracteres'),
    uuid_cfdi: z.string().uuid('uuid_cfdi inválido').optional().nullable(),
    fecha_emision: fechaIsoSchema,
    fecha_vencimiento: fechaIsoSchema,
    condicion_pago_id: idSchema.optional().nullable(),
    regimen_fiscal_emisor_id: idSchema.optional().nullable(),
    regimen_fiscal_receptor_id: idSchema.optional().nullable(),
    emision_tipo: z.enum(['normal', 'reimpresa', 'correccion']).optional().default('normal'),
    conceptos: z.array(conceptoInput).min(1, 'La factura requiere al menos un concepto')
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!fechaVencimientoMayor(data)) {
      ctx.addIssue({
        code: 'custom',
        path: ['fecha_vencimiento'],
        message: 'fecha_vencimiento debe ser >= fecha_emision'
      })
    }
  })

export const updateFacturaSchema = z
  .object({
    serie: z.string().trim().min(1).max(20).optional(),
    folio: z.string().trim().min(1).max(20).optional(),
    uuid_cfdi: z.string().uuid('uuid_cfdi inválido').nullable().optional(),
    fecha_emision: fechaIsoSchema.optional(),
    fecha_vencimiento: fechaIsoSchema.optional(),
    condicion_pago_id: idSchema.nullable().optional(),
    regimen_fiscal_emisor_id: idSchema.nullable().optional(),
    regimen_fiscal_receptor_id: idSchema.nullable().optional(),
    emision_tipo: z.enum(['normal', 'reimpresa', 'correccion']).optional(),
    conceptos: z.array(conceptoInput).min(1).optional()
  })
  .strict()
  .superRefine((data, ctx) => {
    if (Object.keys(data).length === 0) {
      ctx.addIssue({ code: 'custom', message: 'Debe enviar al menos un campo para actualizar' })
    }
    if (
      data.fecha_emision !== undefined &&
      data.fecha_vencimiento !== undefined &&
      data.fecha_vencimiento < data.fecha_emision
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['fecha_vencimiento'],
        message: 'fecha_vencimiento debe ser >= fecha_emision'
      })
    }
  })

export const motivoSchema = z
  .object({
    motivo: z.string().trim().min(3).max(500)
  })
  .strict()
