import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const conceptoSchema = z
  .object({
    descripcion: z.string().trim().min(1),
    tipo_concepto: z.enum(['producto', 'servicio']),
    producto_id: idSchema.nullish(),
    servicio_id: idSchema.nullish(),
    cantidad: z.number().positive(),
    unidad_medida_id: idSchema.nullable().optional(),
    precio_estimado: z.number().min(0).nullable().optional(),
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

export const createSolicitudSchema = z.object({
  empresa_id: idSchema,
  centro_costo_id: idSchema,
  tipo: z.enum(['material', 'servicio']),
  descripcion: z.string().trim().min(1),
  justificacion: z.string().trim().min(1),
  fecha_solicitud: fechaIsoSchema,
  fecha_requerida: fechaIsoSchema.nullable().optional(),
  conceptos: z.array(conceptoSchema).min(1),
  distribuciones: repartoCentrosSchema.optional()
})

export const updateSolicitudSchema = z
  .object({
    empresa_id: idSchema.optional(),
    centro_costo_id: idSchema.optional(),
    tipo: z.enum(['material', 'servicio']).optional(),
    descripcion: z.string().trim().min(1).optional(),
    justificacion: z.string().trim().min(1).optional(),
    fecha_solicitud: fechaIsoSchema.optional(),
    fecha_requerida: fechaIsoSchema.nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1).optional(),
    distribuciones: repartoCentrosSchema.optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const rechazarSchema = z.object({
  motivo_rechazo: z.string().trim().min(1)
})
