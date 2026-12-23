import { describe, expect, it } from '@jest/globals'
import { generarOrdenPdf } from '../emails/ordenCompraPdf.js'

const orden = {
  folio: 'OC-TEST-001',
  fechaOrden: '2026-12-16',
  fechaEntrega: '2026-12-20',
  fechaRequerida: '2026-12-19',
  solicitudFolio: 'SOL-TEST-001',
  empresa: { nombre: 'Empresa Demo SA', rfc: 'EDE120101AB1' },
  proveedor: 'Esteren',
  proveedorDetalle: {
    razon_social: 'Esteren',
    nombre_comercial: 'Esteren SA',
    rfc: 'EST010101XX1',
    correo: 'ventas@esteren.test',
    telefono: '555-1234',
    direccion: 'Av. Prueba 123',
    ciudad: 'CDMX',
    estado: 'CDMX'
  },
  condicion: 'Crédito 30',
  metodoPago: 'Transferencia',
  temporada: '2026-2027',
  cotizacionNumero: 'COT-TEST-001',
  tipoCambio: 1,
  elaboradoPor: 'Ana Elaboradora',
  aprobadoPor: 'Luis Aprobador',
  moneda: 'MXN',
  conceptos: [
    {
      descripcion: 'Ratón',
      unidad: 'pieza',
      cantidad: 10,
      precioUnitario: 48,
      impuestos: 76.8,
      retenciones: 0,
      total: 556.8
    }
  ],
  subtotal: 480,
  impuestos: 76.8,
  retenciones: 0,
  total: 556.8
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
    expect(texto).toContain('Empresa Demo SA')
    expect(texto).toContain('EDE120101AB1')
    expect(texto).toContain('EST010101XX1')
    expect(texto).toContain('SOL-TEST-001')
    expect(texto).toContain('2026-2027')
    expect(texto).toContain('Crédito 30')
    expect(texto).toContain('Transferencia')
    expect(texto).toContain('COT-TEST-001')
    expect(texto).toContain('Ana Elaboradora')
    expect(texto).toContain('Luis Aprobador')
    expect(texto).toContain('pieza')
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

  it('trunca descripciones más altas que una página sin explotar', async () => {
    const conceptos = [
      {
        descripcion: 'Concepto ' + 'x'.repeat(6000),
        cantidad: 1,
        precioUnitario: 10,
        total: 10
      }
    ]
    const buf = await generarOrdenPdf({ ...orden, conceptos })
    expect(buf.subarray(0, 4).toString()).toBe('%PDF')
    const paginas = (buf.toString('latin1').match(/\/Type \/Page[^s]/g) || []).length
    expect(paginas).toBeLessThanOrEqual(3)
  })
})
