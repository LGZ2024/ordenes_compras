import { afterAll, describe, expect, it, jest } from '@jest/globals'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { Empresa } from '../models/empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Usuario } from '../models/usuarios.js'
import { Rol } from '../models/roles.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { Proveedor } from '../models/proveedores.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { HistorialEstado } from '../models/historial_estados.js'
import { OrdenCompra } from '../models/ordenes_compra.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { CondicionPago } from '../models/condiciones_pago.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const enviarCorreoMock = jest.fn(async () => ({ messageId: 'mock-message-id' }))
jest.unstable_mockModule('../emails/index.js', () => ({ enviarCorreo: enviarCorreoMock }))

const { enviarOrdenProveedor, getOrdenPdf } =
  await import('../modules/compras/services/ordenes.service.js')

afterAll(() => cleanupFixtures(['envprov-', 'EnvProv ']))

describeDb('enviarOrdenProveedor', () => {
  it('devuelve éxito aunque falle el historial y envuelve errores SMTP', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `envprov-rol-${suffix}` })
    const user = await Usuario.create({
      nombre_completo: 'Env Prov Test',
      usuario: `envprov-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `EnvProv Emp ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `EP${suffix % 10000}`,
      nombre: `EnvProv Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const proveedor = await Proveedor.create({
      razon_social: `EnvProv Prov ${suffix}`,
      correo: 'prov@test.mx'
    })
    const solicitud = await SolicitudCompra.create({
      folio: `SOL-EP-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: user.id,
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      tipo: 'material',
      descripcion: `EnvProv sol ${suffix}`,
      justificacion: 'enviar proveedor test',
      estado: 'orden_generada'
    })
    const [cot] = await sequelize.query(
      `INSERT INTO cotizaciones (solicitud_id, proveedor_id, numero_version, tipo_cambio_mxn, estado, created_at, updated_at)
       VALUES (${solicitud.id}, ${proveedor.id}, 1, 1, 'seleccionada', NOW(), NOW())`
    )
    const [metodoPago] = await MetodoPago.findOrCreate({
      where: { nombre: 'Transferencia' },
      defaults: { nombre: 'Transferencia' }
    })
    const condicionPago = await CondicionPago.create({
      nombre: `EnvProv condición ${suffix}`,
      dias_credito: 30
    })
    const [orden] = await sequelize.query(
      `INSERT INTO ordenes_compra
         (folio, solicitud_id, proveedor_id, cotizacion_id, metodo_pago_id, condicion_pago_id,
          fecha_orden, subtotal, impuestos,
          retenciones, total, moneda, tipo_cambio_mxn, estado, elaborado_por, created_at, updated_at)
       VALUES ('OC-EP-${suffix}', ${solicitud.id}, ${proveedor.id}, ${cot}, ${metodoPago.id},
         ${condicionPago.id}, '2026-12-16',
         0, 0, 0, 0, 'MXN', 1, 'generada', ${user.id}, NOW(), NOW())`
    )

    try {
      // historial falla dentro de la tx de marcado -> aborta todo, no se envía correo
      const spyHist = jest.spyOn(HistorialEstado, 'create').mockRejectedValue(new Error('db down'))
      await expect(enviarOrdenProveedor(orden, user.id)).rejects.toThrow('db down')
      expect(enviarCorreoMock).toHaveBeenCalledTimes(0)
      expect((await OrdenCompra.findByPk(orden)).estado).toBe('generada')
      spyHist.mockRestore()

      // SMTP falla -> error envuelto y la orden se compensa a 'generada' para reintentar
      enviarCorreoMock.mockRejectedValueOnce(new Error('SMTP down'))
      await expect(enviarOrdenProveedor(orden, user.id)).rejects.toThrow(
        'No se pudo enviar el correo al proveedor: SMTP down'
      )
      expect(enviarCorreoMock).toHaveBeenCalledTimes(1)
      expect((await OrdenCompra.findByPk(orden)).estado).toBe('generada')

      // correo exitoso desde generada -> enviada automática (+ solicitud)
      const ok2 = await enviarOrdenProveedor(orden, user.id)
      expect(ok2).toEqual({ success: true, messageId: 'mock-message-id' })
      expect(enviarCorreoMock).toHaveBeenCalledTimes(2)

      // segundo envío tras éxito: ya confirmado -> alreadySent sin reenviar
      const ok3 = await enviarOrdenProveedor(orden, user.id)
      expect(ok3).toEqual({ success: true, alreadySent: true })
      expect(enviarCorreoMock).toHaveBeenCalledTimes(2)
      // reclamo vencido sin confirmar (crash a media ventana): se retoma y reenvía
      await OrdenCompra.update(
        { correo_enviado_at: null, correo_reclamo_at: new Date(Date.now() - 360000) },
        { where: { id: orden } }
      )
      const ok4 = await enviarOrdenProveedor(orden, user.id)
      expect(ok4.success).toBe(true)
      expect(enviarCorreoMock).toHaveBeenCalledTimes(3)
      const ordenTrasEnvio = await OrdenCompra.findByPk(orden)
      expect(ordenTrasEnvio.estado).toBe('enviada')
      const solTrasEnvio = await SolicitudCompra.findByPk(solicitud.id)
      expect(solTrasEnvio.estado).toBe('enviada_proveedor')

      // descarga PDF de la misma orden
      const { folio, pdf } = await getOrdenPdf(orden, user.id)
      expect(folio).toBe(`OC-EP-${suffix}`)
      expect(Buffer.isBuffer(pdf)).toBe(true)
      expect(pdf.subarray(0, 4).toString()).toBe('%PDF')
    } finally {
      await sequelize.query(`DELETE FROM ordenes_compra WHERE id = ${orden}`)
      await sequelize.query(`DELETE FROM cotizaciones WHERE id = ${cot}`)
      await solicitud.destroy({ force: true })
      await proveedor.destroy({ force: true })
      await PresupuestoCentroCosto.destroy({ where: { centro_costo_id: centro.id } })
      await centro.destroy({ force: true })
      await HistorialEstado.destroy({ where: { usuario_id: user.id } })
      await UsuarioEmpresa.destroy({ where: { usuario_id: user.id, empresa_id: empresa.id } })
      await empresa.destroy({ force: true })
      await user.destroy({ force: true })
      await condicionPago.destroy({ force: true })
      await rol.destroy({ force: true })
    }
  })
})
