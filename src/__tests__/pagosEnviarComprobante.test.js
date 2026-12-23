import { afterAll, describe, expect, it, jest } from '@jest/globals'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { Rol } from '../models/roles.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { Proveedor } from '../models/proveedores.js'
import { Pago } from '../models/pagos.js'
import { AplicacionPago } from '../models/aplicaciones_pago.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { HistorialEstado } from '../models/historial_estados.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const enviarCorreoMock = jest.fn(async () => ({ messageId: 'mock-pago' }))
jest.unstable_mockModule('../emails/index.js', () => ({ enviarCorreo: enviarCorreoMock }))

const { enviarComprobantePago } = await import('../modules/compras/services/pagos.service.js')

describeDb('enviar comprobante de pago', () => {
  const pagados = []
  const facturas = []

  afterAll(async () => {
    try {
      if (pagados.length) {
        await AplicacionPago.destroy({ where: { pago_id: pagados } })
        await Pago.destroy({ where: { id: pagados } })
      }
      if (facturas.length) await FacturaProveedor.destroy({ where: { id: facturas } })
    } finally {
      await cleanupFixtures(['pec-', 'Pec Emp ', 'Pec Prov '])
    }
  })

  it('envía PDF con aplicaciones, exige procesado y correo del proveedor', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `pec-rol-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'pec-user',
      usuario: `pec-user-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `Pec Emp ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id: empresa.id })
    const proveedor = await Proveedor.create({
      razon_social: `Pec Prov ${suffix}`,
      correo: 'pagos@pec.mx',
      rfc: 'PEC010101AAA'
    })
    const proveedorSinCorreo = await Proveedor.create({
      razon_social: `Pec Prov Dos ${suffix}`
    })
    const [metodo] = await MetodoPago.findOrCreate({ where: { nombre: 'Transferencia' } })

    const factura = await FacturaProveedor.create({
      empresa_id: empresa.id,
      proveedor_id: proveedor.id,
      serie: 'PEC',
      folio: '1',
      fecha_emision: '2026-12-10',
      fecha_vencimiento: '2027-01-10',
      moneda: 'MXN',
      tipo_cambio_mxn: 1,
      subtotal: 100,
      impuestos: 0,
      retenciones: 0,
      total: 100,
      estado: 'aprobada'
    })
    facturas.push(factura.id)

    const pagoProcesado = await Pago.create({
      folio: `PAG-PEC-${suffix}`,
      empresa_id: empresa.id,
      proveedor_id: proveedor.id,
      fecha_pago: '2026-12-22',
      monto: 100,
      moneda: 'MXN',
      tipo_cambio_mxn: 1,
      created_by: usuario.id,
      metodo_pago_id: metodo.id,
      estado: 'procesado',
      procesado_por: usuario.id
    })
    pagados.push(pagoProcesado.id)
    await AplicacionPago.create({
      pago_id: pagoProcesado.id,
      factura_id: factura.id,
      monto_aplicado: 100
    })

    const pagoBorrador = await Pago.create({
      folio: `PAG-PEC-B-${suffix}`,
      empresa_id: empresa.id,
      proveedor_id: proveedor.id,
      fecha_pago: '2026-12-22',
      monto: 10,
      moneda: 'MXN',
      tipo_cambio_mxn: 1,
      created_by: usuario.id,
      metodo_pago_id: metodo.id,
      estado: 'borrador'
    })
    pagados.push(pagoBorrador.id)

    const pagoSinCorreo = await Pago.create({
      folio: `PAG-PEC-C-${suffix}`,
      empresa_id: empresa.id,
      proveedor_id: proveedorSinCorreo.id,
      fecha_pago: '2026-12-22',
      monto: 10,
      moneda: 'MXN',
      tipo_cambio_mxn: 1,
      created_by: usuario.id,
      metodo_pago_id: metodo.id,
      estado: 'procesado',
      procesado_por: usuario.id
    })
    pagados.push(pagoSinCorreo.id)

    // Envío OK: PDF generado adjunto + correo al proveedor + historial
    const ok = await enviarComprobantePago(pagoProcesado.id, usuario.id)
    expect(ok).toEqual({ success: true, messageId: 'mock-pago' })
    expect(enviarCorreoMock).toHaveBeenCalledTimes(1)
    const llamada = enviarCorreoMock.mock.calls[0][0]
    expect(llamada.type).toBe('pago')
    expect(llamada.email).toBe('pagos@pec.mx')
    expect(llamada.attachments[0].filename).toBe(`Pago-${pagoProcesado.folio}.pdf`)
    expect(llamada.attachments[0].content.subarray(0, 4).toString()).toBe('%PDF')
    const hist = await HistorialEstado.findOne({
      where: { entidad: 'pago', entidad_id: pagoProcesado.id }
    })
    expect(hist.comentario).toContain('Comprobante de pago enviado al proveedor')

    // Gates: no procesado -> conflicto; sin correo -> validación
    await expect(enviarComprobantePago(pagoBorrador.id, usuario.id)).rejects.toThrow(/procesado/)
    await expect(enviarComprobantePago(pagoSinCorreo.id, usuario.id)).rejects.toThrow(/correo/)
    expect(enviarCorreoMock).toHaveBeenCalledTimes(1)
  })
})
