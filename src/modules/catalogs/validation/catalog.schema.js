import { z } from 'zod'
import { idSchema, requireAtLeastOneKey } from '../../users/validation/common.schema.js'
import { aMayusculas, capitalizar } from '../../../shared/validation/normalizaTexto.js'

export const createMonedaSchema = z
  .object({
    codigo: z
      .string()
      .trim()
      .transform(aMayusculas)
      .pipe(z.string().regex(/^[A-Z]{3}$/, 'Debe ser de3 letras mayúsculas')),
    nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(80)),
    simbolo: z.string().trim().max(8).nullable().optional(),
    tipo_cambio_mxn: z.number().gt(0).nullable().optional(),
    decimales: z.number().int().min(0).max(4).optional(),
    activo: z.boolean().optional()
  })
  .refine((data) => data.codigo === 'MXN' || data.tipo_cambio_mxn != null, {
    message: 'tipo_cambio_mxn es requerido para monedas distintas de MXN',
    path: ['tipo_cambio_mxn']
  })

export const updateMonedaSchema = z
  .object({
    codigo: z
      .string()
      .trim()
      .transform(aMayusculas)
      .pipe(z.string().regex(/^[A-Z]{3}$/, 'Debe ser de3 letras mayúsculas'))
      .optional(),
    nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(80)).optional(),
    simbolo: z.string().trim().max(8).nullable().optional(),
    tipo_cambio_mxn: z.number().gt(0).nullable().optional(),
    decimales: z.number().int().min(0).max(4).optional(),
    activo: z.boolean().optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createRegimenFiscalSchema = z.object({
  codigo: z
    .string()
    .trim()
    .regex(/^\d{3}$/, 'Debe ser de 3 dígitos'),
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(150)),
  tipo_persona: z.enum(['fisica', 'moral', 'extranjero']),
  activo: z.boolean().optional()
})

export const updateRegimenFiscalSchema = createRegimenFiscalSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createUnidadMedidaSchema = z.object({
  codigo: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(
      z
        .string()
        .min(1)
        .max(20)
        .regex(/^[A-Z0-9_-]+$/)
    ),
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(100)),
  permite_decimales: z.boolean().optional(),
  activo: z.boolean().optional()
})

export const updateUnidadMedidaSchema = createUnidadMedidaSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createMetodoPagoSchema = z.object({
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(100)),
  activo: z.boolean().optional(),
  claves_sat: z
    .array(
      z
        .string()
        .trim()
        .transform(aMayusculas)
        .pipe(z.string().regex(/^\d{2}$/))
    )
    .max(22)
    .optional()
})

export const updateMetodoPagoSchema = createMetodoPagoSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createTemporadaSchema = z.object({
  temporada: z.string().trim().min(1).max(20),
  activo: z.boolean().optional()
})

export const updateTemporadaSchema = createTemporadaSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createCondicionPagoSchema = z.object({
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(100)),
  dias_credito: z.number().int().min(0).nullable().optional(),
  activo: z.boolean().optional()
})

export const updateCondicionPagoSchema = createCondicionPagoSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createProductoSchema = z.object({
  sku: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().min(1).max(50))
    .nullable()
    .optional(),
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(150)),
  descripcion: z.string().trim().max(2000).nullable().optional(),
  unidad_medida_id: idSchema,
  moneda: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().regex(/^[A-Z]{3}$/))
    .optional(),
  controla_inventario: z.boolean().optional(),
  clasificacion: z.enum(['P', 'NP']),
  activo: z.boolean().optional()
})

export const updateProductoSchema = createProductoSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createServicioSchema = z.object({
  codigo: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().min(1).max(50))
    .nullable()
    .optional(),
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(150)),
  descripcion: z.string().trim().max(2000).nullable().optional(),
  unidad_medida_id: idSchema.nullable().optional(),
  moneda: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().regex(/^[A-Z]{3}$/))
    .optional(),
  activo: z.boolean().optional()
})

export const updateServicioSchema = createServicioSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createAlmacenSchema = z.object({
  empresa_id: idSchema,
  codigo: z.string().trim().transform(aMayusculas).pipe(z.string().min(1).max(30)),
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(150)),
  activo: z.boolean().optional(),
  es_default: z.boolean().optional()
})

export const updateAlmacenSchema = createAlmacenSchema
  .omit({ empresa_id: true })
  .extend({ empresa_id: z.undefined({ error: 'La empresa no se puede cambiar' }) })
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createCentroCostoSchema = z.object({
  empresa_id: idSchema,
  clave: z.string().trim().transform(aMayusculas).pipe(z.string().min(1).max(30)),
  nombre: z.string().trim().transform(capitalizar).pipe(z.string().min(1).max(150)),
  activo: z.boolean().optional()
})

export const updateCentroCostoSchema = createCentroCostoSchema
  .omit({ empresa_id: true })
  .extend({ empresa_id: z.undefined({ error: 'La empresa no se puede cambiar' }) })
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createProveedorSchema = z.object({
  razon_social: z.string().trim().transform(aMayusculas).pipe(z.string().min(1).max(200)),
  nombre_comercial: z
    .string()
    .trim()
    .transform(capitalizar)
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
  contacto: z
    .string()
    .trim()
    .transform(capitalizar)
    .pipe(z.string().max(150))
    .nullable()
    .optional(),
  telefono: z.string().trim().max(30).nullable().optional(),
  correo: z.string().trim().email().max(150).nullable().optional(),
  direccion: z.string().trim().max(250).nullable().optional(),
  ciudad: z.string().trim().transform(capitalizar).pipe(z.string().max(100)).nullable().optional(),
  estado: z.string().trim().transform(capitalizar).pipe(z.string().max(100)).nullable().optional(),
  condicion_pago_id: idSchema.nullable().optional(),
  cuenta_bancaria: z.string().trim().max(50).nullable().optional(),
  regimen_fiscal_id: idSchema.nullable().optional(),
  activo: z.boolean().optional()
})

export const updateProveedorSchema = createProveedorSchema
  .partial()
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

const precioBase = {
  codigo_producto_proveedor: z.string().trim().max(80).nullable().optional(),
  precio_unitario: z.number().min(0).nullable().optional(),
  moneda: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().regex(/^[A-Z]{3}$/))
    .optional(),
  dias_entrega: z.number().int().min(0).nullable().optional(),
  cantidad_minima: z.number().min(0).nullable().optional()
}

export const createProveedorProductoSchema = z.object({
  producto_id: idSchema,
  ...precioBase
})

export const updateProveedorProductoSchema = z
  .object({
    codigo_producto_proveedor: precioBase.codigo_producto_proveedor,
    precio_unitario: precioBase.precio_unitario,
    moneda: precioBase.moneda,
    dias_entrega: precioBase.dias_entrega,
    cantidad_minima: precioBase.cantidad_minima,
    activo: z.boolean().optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })

export const createProveedorServicioSchema = z.object({
  servicio_id: idSchema,
  codigo_servicio_proveedor: z.string().trim().max(80).nullable().optional(),
  precio_unitario: z.number().min(0).nullable().optional(),
  moneda: z
    .string()
    .trim()
    .transform(aMayusculas)
    .pipe(z.string().regex(/^[A-Z]{3}$/))
    .optional(),
  dias_entrega: z.number().int().min(0).nullable().optional()
})

export const updateProveedorServicioSchema = z
  .object({
    codigo_servicio_proveedor: z.string().trim().max(80).nullable().optional(),
    precio_unitario: z.number().min(0).nullable().optional(),
    moneda: z
      .string()
      .trim()
      .transform(aMayusculas)
      .pipe(z.string().regex(/^[A-Z]{3}$/))
      .optional(),
    dias_entrega: z.number().int().min(0).nullable().optional(),
    activo: z.boolean().optional()
  })
  .refine(requireAtLeastOneKey, { message: 'Debe enviar al menos un campo' })
