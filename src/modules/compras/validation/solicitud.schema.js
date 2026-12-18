import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const impuestoSolicitudSchema = z
  .object({
    codigo_impuesto: z.string().trim().min(1).max(10),
    tipo_impuesto: z.enum(['traslado', 'retencion']),
    tipo_factor: z.enum(['tasa', 'cuota', 'exento']),
    tasa_cuota: z.number().min(0).nullable().optional()
  })
  .superRefine((impuesto, ctx) => {
    if (impuesto.tipo_factor === 'exento') {
      if (impuesto.tasa_cuota != null) {
        ctx.addIssue({ code: 'custom', message: 'exento no lleva tasa_cuota' })
      }
    } else if (impuesto.tasa_cuota == null) {
      ctx.addIssue({ code: 'custom', message: 'tasa y cuota requieren tasa_cuota' })
    }
  })

const conceptoSchema = z
  .object({
    descripcion: z.string().trim().min(1),
    tipo_concepto: z.enum(['producto', 'servicio']),
    producto_id: idSchema.nullish(),
    servicio_id: idSchema.nullish(),
    cantidad: z.number().positive(),
    unidad_medida_id: idSchema.nullable().optional(),
    precio_estimado: z.number().min(0).nullable().optional(),
    distribuciones: z
      .array(
        z.object({
          centro_costo_id: idSchema,
          porcentaje: z.number().gt(0).max(100)
        })
      )
      .min(1)
      .optional(),
    impuestos: z.array(impuestoSolicitudSchema).optional(),
    moneda_estimacion: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .default('MXN'),
    tipo_cambio_mxn_estimado: z.number().gt(0).default(1)
  })
  .refine(
    (concepto) =>
      (concepto.tipo_concepto === 'producto' &&
        concepto.producto_id != null &&
        concepto.servicio_id == null) ||
      (concepto.tipo_concepto === 'servicio' &&
        concepto.servicio_id != null &&
        concepto.producto_id == null),
    { message: 'El renglón debe vincular un producto o un servicio' }
  )
  .refine(
    (concepto) =>
      concepto.moneda_estimacion !== 'MXN' || Number(concepto.tipo_cambio_mxn_estimado) === 1,
    { message: 'El tipo de cambio de estimación en MXN debe ser 1' }
  )

export const distribucionesSchema = z.object({
  distribuciones: z
    .array(
      z.object({
        concepto_solicitud_id: idSchema,
        centro_costo_id: idSchema,
        porcentaje: z.number().gt(0).max(100)
      })
    )
    .min(1)
})

const repartoCentrosSchema = z
  .array(
    z.object({
      centro_costo_id: idSchema,
      porcentaje: z.number().gt(0).max(100)
    })
  )
  .min(1)

const flujoDirectoRefine = (data, ctx) => {
  if (data.requiere_cotizacion !== false) return
  if (data.condicion_pago_id == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['condicion_pago_id'],
      message: 'condicion_pago_id es requerido en solicitud directa sin cotización'
    })
  }
  if (data.metodo_pago == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['metodo_pago'],
      message: 'metodo_pago es requerido en solicitud directa sin cotización'
    })
  }
  if (data.moneda == null || data.moneda === '') {
    ctx.addIssue({
      code: 'custom',
      path: ['moneda'],
      message: 'moneda es requerido en solicitud directa sin cotización'
    })
  }
  if (data.proveedor_id == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['proveedor_id'],
      message: 'proveedor_id es requerido en solicitud directa sin cotización'
    })
  }
  ;(data.conceptos || []).forEach((concepto, index) => {
    if (concepto.precio_estimado == null || Number(concepto.precio_estimado) <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['conceptos', index, 'precio_estimado'],
        message: 'precio_estimado debe ser mayor a 0 en solicitud directa sin cotización'
      })
    }
  })
}

export const createSolicitudSchema = z
  .object({
    empresa_id: idSchema,
    centro_costo_id: idSchema,
    temporada_id: idSchema,
    requiere_cotizacion: z.boolean().optional().default(true),
    proveedor_id: idSchema.nullable().optional(),
    metodo_pago: z.enum(['transferencia', 'deposito', 'contado']).nullable().optional(),
    condicion_pago_id: idSchema.nullable().optional(),
    moneda: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .nullable()
      .optional(),
    tipo_cambio_mxn: z.number().gt(0).nullable().optional(),
    tipo: z.enum(['material', 'servicio']),
    descripcion: z.string().trim().min(1),
    justificacion: z.string().trim().max(2000).nullable().optional(),
    fecha_solicitud: fechaIsoSchema,
    fecha_requerida: fechaIsoSchema.nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1),
    distribuciones: repartoCentrosSchema.optional()
  })
  .superRefine(flujoDirectoRefine)

export const updateSolicitudSchema = z
  .object({
    empresa_id: idSchema.optional(),
    centro_costo_id: idSchema.optional(),
    temporada_id: idSchema.nullable().optional(),
    requiere_cotizacion: z.boolean().optional(),
    proveedor_id: idSchema.nullable().optional(),
    metodo_pago: z.enum(['transferencia', 'deposito', 'contado']).nullable().optional(),
    condicion_pago_id: idSchema.nullable().optional(),
    moneda: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .nullable()
      .optional(),
    tipo_cambio_mxn: z.number().gt(0).nullable().optional(),
    tipo: z.enum(['material', 'servicio']).optional(),
    descripcion: z.string().trim().min(1).optional(),
    justificacion: z.string().trim().max(2000).nullable().optional(),
    fecha_solicitud: fechaIsoSchema.optional(),
    fecha_requerida: fechaIsoSchema.nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1).optional(),
    distribuciones: repartoCentrosSchema.optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
  .superRefine((data, ctx) => {
    if (data.requiere_cotizacion !== false) return
    if (data.condicion_pago_id === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['condicion_pago_id'],
        message: 'condicion_pago_id es requerido en solicitud directa sin cotización'
      })
    }
    if (data.metodo_pago === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['metodo_pago'],
        message: 'metodo_pago es requerido en solicitud directa sin cotización'
      })
    }
    if (data.moneda === null || data.moneda === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['moneda'],
        message: 'moneda es requerido en solicitud directa sin cotización'
      })
    }
    if (data.proveedor_id === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['proveedor_id'],
        message: 'proveedor_id es requerido en solicitud directa sin cotización'
      })
    }
    ;(data.conceptos || []).forEach((concepto, index) => {
      if (concepto.precio_estimado == null || Number(concepto.precio_estimado) <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['conceptos', index, 'precio_estimado'],
          message: 'precio_estimado debe ser mayor a 0 en solicitud directa sin cotización'
        })
      }
    })
  })

export const rechazarSchema = z.object({
  motivo_rechazo: z.string().trim().min(1)
})
