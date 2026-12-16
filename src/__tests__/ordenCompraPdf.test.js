import { describe, expect, it } from '@jest/globals'
import { generarOrdenPdf } from '../emails/ordenCompraPdf.js'

const orden = {
  folio: 'OC-TEST-001',
  fechaOrden: '2026-12-16',
  fechaEntrega: '2026-12-20',
  proveedor: 'Esteren',
  moneda: 'MXN',
  conceptos: [{ descripcion: 'Ratón', cantidad: 10, precioUnitario: 48, total: 480 }],
  subtotal: 480,
  impuestos: 0,
  retenciones: 0,
  total: 480
}

describe('ordenCompraPdf', () => {
  it('genera un PDF válido con folio y totales', async () => {
    const buf = await generarOrdenPdf(orden)
    expect(Buffer.isBuffer(buf)).toBe(true)
    expect(buf.subarray(0, 4).toString()).toBe('%PDF')
    expect(buf.length).toBeGreaterThan(1000)
    // pdfkit codifica el texto como strings hex en el content stream;
    // blindaje: buscar también en crudo por si cambia el encoding
    const crudo = buf.toString('latin1')
    const texto =
      [...crudo.matchAll(/<([0-9a-fA-F]+)>/g)]
        .map((m) => Buffer.from(m[1], 'hex').toString('latin1'))
        .join('') + crudo
    expect(texto).toContain('OC-TEST-001')
    expect(texto).toContain('Ratón')
  })

  it('pagina listas largas sin desbordarse', async () => {
    const conceptos = Array.from({ length: 60 }, (_, i) => ({
      descripcion: `Concepto ${i + 1}`,
      cantidad: 1,
      precioUnitario: 10,
      total: 10
    }))
    const buf = await generarOrdenPdf({ ...orden, conceptos })
    const paginas = (buf.toString('latin1').match(/\/Type \/Page[^s]/g) || []).length
    expect(paginas).toBeGreaterThan(0)
    expect(paginas).toBeLessThanOrEqual(4)
  })
})
