import { z } from 'zod'
import { idSchema } from '../../users/validation/common.schema.js'
import { fechaIsoSchema } from '../../../shared/validation/date.schema.js'

export const createSolicitudInventarioSchema = z.object({
  empresa_id: idSchema,
  tipo: z.enum(['consumo_interno', 'traspaso', 'ajuste', 'merma']),
  almacen_origen_id: idSchema,
  almacen_destino_id: idSchema.nullable().optional(),
  centro_costo_id: idSchema.nullable().optional(),
  fecha_solicitud: fechaIsoSchema.optional(),
  comentario: z.string().trim().max(1000).nullable().optional(),
  detalles: z
    .array(
      z.object({
        producto_id: idSchema,
        cantidad_solicitada: z.number().positive().multipleOf(0.01).max(999999999999.99),
        descripcion: z.string().trim().max(1000).nullable().optional()
      })
    )
    .min(1)
    .max(500)
})

export const rechazarSolicitudInventarioSchema = z.object({
  motivo_rechazo: z.string().trim().min(1).max(500)
})

export const cancelarSolicitudInventarioSchema = z.object({
  motivo_cancelacion: z.string().trim().min(1).max(500)
})

export const cantidadesDetalleSchema = z.object({
  detalles: z
    .array(
      z.object({
        detalle_id: idSchema,
        cantidad: z.number().min(0).multipleOf(0.01).max(999999999999.99)
      })
    )
    .min(1)
    .max(500)
})
