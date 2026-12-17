import { describe, expect, it } from '@jest/globals'
import { ordenCompraTemplate } from '../emails/templates/ordenCompra.template.js'
import { enviarCorreo } from '../emails/index.js'

describe('ordenCompra template', () => {
  it('arma asunto con folio y html con proveedor y total', () => {
    const t = ordenCompraTemplate({
      folio: 'OC-TEST-009',
      data: {
        proveedor: 'Esteren',
        fechaOrden: '2026-12-16',
        fechaEntrega: null,
        condicion: 'Contado',
        moneda: 'MXN',
        conceptos: [{ descripcion: 'Ratón', cantidad: 2, precioUnitario: 20, total: 40 }],
        subtotal: 40,
        impuestos: 0,
        retenciones: 0,
        total: 40
      }
    })
    expect(t.subject).toContain('OC-TEST-009')
    expect(t.html).toContain('Esteren')
    expect(t.html).toContain('Ratón')
    expect(t.html).toContain('Total')
    expect(t.from).toBeTruthy()
  })

  it('escapa HTML en los valores interpolados', () => {
    const t = ordenCompraTemplate({
      folio: 'OC-<script>alert(1)</script>',
      data: {
        proveedor: '<img src=x onerror=alert(1)>',
        fechaOrden: '2026-12-16',
        fechaEntrega: null,
        condicion: '<b>Cond</b>',
        moneda: 'MXN',
        conceptos: [
          { descripcion: '<a href="evil">Concepto</a>', cantidad: 1, precioUnitario: 1, total: 1 }
        ],
        subtotal: 1,
        impuestos: 0,
        retenciones: 0,
        total: 1
      }
    })
    expect(t.subject).not.toContain('<script>')
    expect(t.html).not.toContain('<img src=x')
    expect(t.html).not.toContain('<a href="evil">')
    expect(t.html).toContain('&lt;img src=x')
    expect(t.html).toContain('&lt;a href=')
  })

  it('valida campos requeridos antes de tocar SMTP', async () => {
    await expect(enviarCorreo({ type: 'ordenCompra', email: 'a@b.c' })).rejects.toThrow(
      'Faltan campos'
    )
    await expect(enviarCorreo({ type: 'noexiste', email: 'a@b.c' })).rejects.toThrow('no válido')
  })

  it('rechaza tipos legacy de otro proyecto', async () => {
    await expect(
      enviarCorreo({ type: 'solicitud', email: 'a@b.c', nombre: 'x', solicitudId: '1' })
    ).rejects.toThrow('no válido')
  })
})
