import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

const escalarValido = (valor, decimales) => {
  const factor = 10 ** decimales
  return Math.abs(valor * factor - Math.round(valor * factor)) < 0.01
}

const porcentajeSchema = z
  .number()
  .gt(0)
  .max(100)
  .refine((valor) => escalarValido(valor, 2), {
    message: 'porcentaje debe tener máximo 2 decimales'
  })

const impuestoSolicitudSchema = z
  .object({
    codigo_impuesto: z.string().trim().min(1).max(10),
    tipo_impuesto: z.enum(['traslado', 'retencion']),
    tipo_factor: z.enum(['tasa', 'cuota', 'exento']),
    tasa_cuota: z.number().min(0).max(1000).nullable().optional()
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
    cantidad: z
      .number()
      .positive()
      .max(9999999999.99)
      .refine((valor) => escalarValido(valor, 2), {
        message: 'cantidad debe tener máximo 2 decimales'
      }),
    unidad_medida_id: idSchema.nullable().optional(),
    precio_estimado: z
      .number()
      .min(0)
      .max(9999999999.9999)
      .refine((valor) => escalarValido(valor, 4), {
        message: 'precio_estimado debe tener máximo 4 decimales'
      })
      .nullable()
      .optional(),
    distribuciones: z
      .array(
        z.object({
          centro_costo_id: idSchema,
          porcentaje: porcentajeSchema
        })
      )
      .min(1)
      .optional(),
    impuestos: z.array(impuestoSolicitudSchema).optional(),
    moneda_estimacion: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    tipo_cambio_mxn_estimado: z.number().gt(0).optional()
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
      concepto.moneda_estimacion !== 'MXN' ||
      concepto.tipo_cambio_mxn_estimado == null ||
      Number(concepto.tipo_cambio_mxn_estimado) === 1,
    { message: 'El tipo de cambio de estimación en MXN debe ser 1' }
  )
  .refine(
    (concepto) => {
      const vistos = new Set()
      for (const imp of concepto.impuestos || []) {
        const clave = `${imp.codigo_impuesto}|${imp.tipo_impuesto}|${imp.tipo_factor}`
        if (vistos.has(clave)) return false
        vistos.add(clave)
      }
      return true
    },
    {
      message:
        'Impuestos duplicados en el mismo concepto (codigo_impuesto, tipo_impuesto, tipo_factor)'
    }
  )

export const distribucionesSchema = z.object({
  distribuciones: z
    .array(
      z.object({
        concepto_solicitud_id: idSchema,
        centro_costo_id: idSchema,
        porcentaje: porcentajeSchema
      })
    )
    .min(1)
})

const repartoCentrosSchema = z
  .array(
    z.object({
      centro_costo_id: idSchema,
      porcentaje: porcentajeSchema
    })
  )
  .min(1)

// Flujo directo: en la solicitud solo se exige proveedor + precio estándar > 0.
// Método de pago, condición, moneda e impuestos se capturan en la orden de compra.
const flujoDirectoRefine = (data, ctx) => {
  if (data.requiere_cotizacion !== false) return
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

const refineTipoYFechas = (data, ctx) => {
  const esperado =
    data.tipo === 'material' ? 'producto' : data.tipo === 'servicio' ? 'servicio' : null
  if (esperado) {
    ;(data.conceptos || []).forEach((concepto, index) => {
      if (concepto.tipo_concepto !== esperado) {
        ctx.addIssue({
          code: 'custom',
          path: ['conceptos', index, 'tipo_concepto'],
          message: `El tipo de concepto debe ser ${esperado} cuando el tipo de solicitud es ${data.tipo}`
        })
      }
    })
  }
  if (data.fecha_solicitud && data.fecha_requerida && data.fecha_requerida < data.fecha_solicitud) {
    ctx.addIssue({
      code: 'custom',
      path: ['fecha_requerida'],
      message: 'fecha_requerida debe ser mayor o igual a fecha_solicitud'
    })
  }
}

const refineConCotizacion = (data, ctx, { soloExplicito = false } = {}) => {
  if (data.requiere_cotizacion === false) return
  if (soloExplicito && data.requiere_cotizacion !== true) return
  for (const campo of [
    'proveedor_id',
    'metodo_pago_id',
    'condicion_pago_id',
    'moneda',
    'tipo_cambio_mxn'
  ]) {
    if (data[campo] != null) {
      ctx.addIssue({
        code: 'custom',
        path: [campo],
        message: `${campo} no aplica en solicitud con cotización; omítelo`
      })
    }
  }
  ;(data.conceptos || []).forEach((concepto, index) => {
    if (concepto.impuestos?.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['conceptos', index, 'impuestos'],
        message:
          'Los impuestos no aplican en solicitud con cotización; se capturan en la cotización'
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
    metodo_pago_id: idSchema.nullable().optional(),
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
    fecha_solicitud: fechaIsoSchema,
    fecha_requerida: fechaIsoSchema.nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1),
    distribuciones: repartoCentrosSchema.optional()
  })
  .superRefine((data, ctx) => {
    flujoDirectoRefine(data, ctx)
    refineTipoYFechas(data, ctx)
    refineConCotizacion(data, ctx)
  })

export const updateSolicitudSchema = z
  .object({
    empresa_id: idSchema.optional(),
    centro_costo_id: idSchema.optional(),
    temporada_id: idSchema.nullable().optional(),
    requiere_cotizacion: z.boolean().optional(),
    proveedor_id: idSchema.nullable().optional(),
    metodo_pago_id: idSchema.nullable().optional(),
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
    fecha_solicitud: fechaIsoSchema.optional(),
    fecha_requerida: fechaIsoSchema.nullable().optional(),
    conceptos: z.array(conceptoSchema).min(1).optional(),
    distribuciones: repartoCentrosSchema.optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
  .superRefine((data, ctx) => {
    refineTipoYFechas(data, ctx)
    refineConCotizacion(data, ctx, { soloExplicito: true })
    if (data.requiere_cotizacion !== false) return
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
