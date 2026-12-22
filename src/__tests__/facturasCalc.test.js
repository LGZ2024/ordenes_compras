import { describe, it, expect } from '@jest/globals'
import {
  round4,
  round2,
  calcularLinea,
  calcularTotales
} from '../modules/compras/services/facturas.calc.js'

describe('facturas.calc', () => {
  it('redondea a 4 y 2 decimales', () => {
    expect(round4(1.23456)).toBe(1.2346)
    expect(round4(0.1 + 0.2)).toBe(0.3)
    expect(round2(1.005)).toBe(1.01)
  })

  it('calcula IVA traslado 16% sobre base', () => {
    const linea = calcularLinea({
      concepto_orden_id: 1,
      cantidad: 2,
      precio_unitario: 100,
      impuestosDetalle: [
        { tipo_impuesto: 'IVA', naturaleza: 'traslado', tasa_o_cuota: 16, exento: false }
      ]
    })
    expect(linea.base).toBe(200)
    expect(linea.impuestos).toBe(32)
    expect(linea.traslado).toBe(32)
    expect(linea.retencion).toBe(0)
    expect(linea.importe).toBe(232)
    expect(linea.totalLinea).toBe(232)
  })

  it('calcula impuesto exento en cero y retención restando del importe', () => {
    const exento = calcularLinea({
      cantidad: 2,
      precio_unitario: 100,
      impuestosDetalle: [
        { tipo_impuesto: 'IVA', naturaleza: 'traslado', tasa_o_cuota: 0, exento: true }
      ]
    })
    expect(exento.traslado).toBe(0)
    expect(exento.importe).toBe(200)

    const retencion = calcularLinea({
      cantidad: 1,
      precio_unitario: 1000,
      impuestosDetalle: [
        { tipo_impuesto: 'ISR', naturaleza: 'retencion', tasa_o_cuota: 10, exento: false }
      ]
    })
    expect(retencion.retencion).toBe(100)
    expect(retencion.traslado).toBe(0)
    expect(retencion.importe).toBe(900)
  })

  it('recalcula importe de cuota ignorando importe enviado por cliente', () => {
    const linea = calcularLinea({
      cantidad: 3,
      precio_unitario: 10,
      impuestosDetalle: [
        {
          tipo_impuesto: 'IEPS',
          naturaleza: 'traslado',
          tipo_factor: 'cuota',
          tasa_o_cuota: 1.5,
          exento: false,
          importe: 9999
        }
      ]
    })
    expect(linea.traslado).toBe(4.5)
    expect(linea.importe).toBe(34.5)
  })

  it('copia impuestos de OC por tipo_factor tasa, cuota y exento', () => {
    const baseCon = {
      cantidad: 2,
      precio_unitario: 100
    }
    const porTasa = calcularLinea(baseCon, {
      impuestosOC: [
        {
          id: 10,
          codigo_impuesto: 'IVA',
          tipo_impuesto: 'traslado',
          tipo_factor: 'tasa',
          tasa_cuota: 16
        }
      ]
    })
    expect(porTasa.impuestosDetalle).toEqual([
      {
        concepto_orden_impuesto_id: 10,
        tipo_impuesto: 'IVA',
        naturaleza: 'traslado',
        tipo_factor: 'tasa',
        tasa_o_cuota: 16,
        exento: false,
        importe: 32
      }
    ])

    const porCuota = calcularLinea(baseCon, {
      impuestosOC: [
        {
          id: 11,
          codigo_impuesto: 'IEPS',
          tipo_impuesto: 'traslado',
          tipo_factor: 'cuota',
          tasa_cuota: 1.5
        }
      ]
    })
    expect(porCuota.impuestosDetalle[0].importe).toBe(3)

    const exento = calcularLinea(baseCon, {
      impuestosOC: [
        {
          id: 12,
          codigo_impuesto: 'IVA',
          tipo_impuesto: 'traslado',
          tipo_factor: 'exento',
          tasa_cuota: null
        }
      ]
    })
    expect(exento.impuestosDetalle[0]).toMatchObject({
      concepto_orden_impuesto_id: 12,
      tasa_o_cuota: 0,
      exento: true,
      importe: 0
    })
    expect(exento.traslado).toBe(0)
  })

  it('calcula totales de factura desde líneas calculadas', () => {
    const lineas = [
      calcularLinea({
        cantidad: 2,
        precio_unitario: 100,
        impuestosDetalle: [
          { tipo_impuesto: 'IVA', naturaleza: 'traslado', tasa_o_cuota: 16, exento: false },
          { tipo_impuesto: 'ISR', naturaleza: 'retencion', tasa_o_cuota: 10, exento: false }
        ]
      }),
      calcularLinea({ cantidad: 1, precio_unitario: 50 })
    ]
    const totales = calcularTotales(lineas)
    expect(totales.subtotal).toBe(250)
    expect(totales.impuestos).toBe(32)
    expect(totales.retenciones).toBe(20)
    expect(totales.total).toBe(262)
    expect(totales.lineas).toHaveLength(2)
  })
})
