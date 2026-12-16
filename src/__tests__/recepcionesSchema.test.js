import { describe, expect, it } from '@jest/globals'
import { createRecepcionSchema } from '../modules/compras/validation/recepcion.schema.js'

describe('recepcion schema', () => {
  it('rejects line quantities outside DECIMAL(12,2)', () => {
    const result = createRecepcionSchema.safeParse({
      orden_compra_id: 1,
      fecha_recepcion: '2026-12-11',
      conceptos: [{ concepto_orden_id: 1, cantidad_recibida: 0, cantidad_rechazada: 10000000000 }]
    })

    expect(result.success).toBe(false)
  })
})
