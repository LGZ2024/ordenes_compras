import { describe, it, expect } from '@jest/globals'
import {
  createFacturaSchema,
  updateFacturaSchema,
  motivoSchema
} from '../modules/compras/validation/factura.schema.mjs'

const validCreate = () => ({
  empresa_id: 1,
  proveedor_id: 2,
  orden_compra_id: 3,
  serie: 'A',
  folio: '123',
  uuid_cfdi: '123e4567-e89b-12d3-a456-426614174000',
  fecha_emision: '2026-12-10',
  fecha_vencimiento: '2026-12-17',
  condicion_pago_id: 1,
  emision_tipo: 'normal',
  conceptos: [
    {
      concepto_orden_id: 5,
      cantidad: 2,
      precio_unitario: 100,
      impuestosDetalle: [
        {
          concepto_orden_impuesto_id: 8,
          tipo_impuesto: 'IVA',
          naturaleza: 'traslado',
          tasa_o_cuota: 16,
          exento: false
        }
      ]
    }
  ]
})

describe('Facturas Schema (Zod)', () => {
  describe('createFacturaSchema', () => {
    it('acepta factura válida con conceptos y fechas', () => {
      const result = createFacturaSchema.safeParse(validCreate())
      expect(result.success).toBe(true)
    })

    it('rechaza campos calculados o estado enviados por cliente', () => {
      for (const extra of [
        { estado: 'aprobada' },
        { subtotal: 100 },
        { impuestos: 16 },
        { retenciones: 0 },
        { total: 116 }
      ]) {
        const result = createFacturaSchema.safeParse({ ...validCreate(), ...extra })
        expect(result.success).toBe(false)
      }
    })

    it('rechaza fecha_vencimiento menor a fecha_emision', () => {
      const data = validCreate()
      data.fecha_vencimiento = '2026-12-09'
      expect(createFacturaSchema.safeParse(data).success).toBe(false)
    })

    it('rechaza cantidad cero o negativa y precio cero', () => {
      for (const cantidad of [0, -1]) {
        const data = validCreate()
        data.conceptos[0].cantidad = cantidad
        expect(createFacturaSchema.safeParse(data).success).toBe(false)
      }
      const data = validCreate()
      data.conceptos[0].precio_unitario = 0
      expect(createFacturaSchema.safeParse(data).success).toBe(false)
    })

    it('rechaza UUID inválido, serie vacía y folio vacío', () => {
      const uuid = validCreate()
      uuid.uuid_cfdi = 'no-uuid'
      expect(createFacturaSchema.safeParse(uuid).success).toBe(false)

      const serie = validCreate()
      serie.serie = ''
      expect(createFacturaSchema.safeParse(serie).success).toBe(false)

      const folio = validCreate()
      folio.folio = ''
      expect(createFacturaSchema.safeParse(folio).success).toBe(false)
    })

    it('rechaza impuesto exento con tasa > 0 o no exento con tasa <= 0', () => {
      const exento = validCreate()
      exento.conceptos[0].impuestosDetalle[0].exento = true
      exento.conceptos[0].impuestosDetalle[0].tasa_o_cuota = 16
      expect(createFacturaSchema.safeParse(exento).success).toBe(false)

      const noExento = validCreate()
      noExento.conceptos[0].impuestosDetalle[0].tasa_o_cuota = 0
      expect(createFacturaSchema.safeParse(noExento).success).toBe(false)
    })
  })

  describe('updateFacturaSchema', () => {
    it('acepta actualización parcial de cabecera', () => {
      expect(updateFacturaSchema.safeParse({ folio: '999' }).success).toBe(true)
    })

    it('rechaza actualización vacía, estado y conceptos vacíos', () => {
      expect(updateFacturaSchema.safeParse({}).success).toBe(false)
      expect(updateFacturaSchema.safeParse({ estado: 'aprobada' }).success).toBe(false)
      expect(updateFacturaSchema.safeParse({ conceptos: [] }).success).toBe(false)
    })

    it('rechaza fechas invertidas cuando ambas vienen en update', () => {
      expect(
        updateFacturaSchema.safeParse({
          fecha_emision: '2026-12-10',
          fecha_vencimiento: '2026-12-01'
        }).success
      ).toBe(false)
    })
  })

  describe('motivoSchema', () => {
    it('acepta motivo trim entre 3 y 500 caracteres', () => {
      expect(motivoSchema.safeParse({ motivo: '  motivo válido  ' }).success).toBe(true)
    })

    it('rechaza motivo corto, vacío o desconocido', () => {
      expect(motivoSchema.safeParse({ motivo: 'ab' }).success).toBe(false)
      expect(motivoSchema.safeParse({ motivo: '   ' }).success).toBe(false)
      expect(motivoSchema.safeParse({ motivo: 'motivo válido', extra: true }).success).toBe(false)
    })
  })
})
