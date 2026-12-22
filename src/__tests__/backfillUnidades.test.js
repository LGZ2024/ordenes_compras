import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { Empresa } from '../models/empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Usuario } from '../models/usuarios.js'
import { Rol } from '../models/roles.js'
import { Proveedor } from '../models/proveedores.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { ConceptoSolicitud } from '../models/conceptos_solicituds.js'
import { Producto } from '../models/productos.js'
import { Servicio } from '../models/servicios.js'
import { UnidadMedida } from '../models/unidades_medidas.js'

const require = createRequire(import.meta.url)
const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip
const suffixSeed = `${process.pid}-${Date.now()}`
const suffix =
  parseInt(createHash('md5').update(suffixSeed).digest('hex').slice(0, 8), 16) % 1000000

describeDb('backfill unidades', () => {
  it('rellena conceptos de cotización y es idempotente', async () => {
    setupAssociations()
    const migration = require('../db/migrations/20261215000000-backfill-unidades-cotizaciones.cjs')

    const rol = await Rol.create({ nombre: `BF-${suffix}` })
    const user = await Usuario.create({
      nombre_completo: 'Backfill Test',
      usuario: `BF-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `BF Emp ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `BF${suffix % 10000}`,
      nombre: `BF Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const proveedor = await Proveedor.create({ razon_social: `BF Prov ${suffix}` })
    const unidadCitada = await UnidadMedida.create({
      codigo: `BFC${suffix}`,
      nombre: `BF U1 ${suffix}`
    })
    const unidadProducto = await UnidadMedida.create({
      codigo: `BFP${suffix}`,
      nombre: `BF U2 ${suffix}`
    })
    const unidadServicio = await UnidadMedida.create({
      codigo: `BFS${suffix}`,
      nombre: `BF U3 ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `BF Prod ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidadProducto.id
    })
    const servicio = await Servicio.create({
      empresa_id: empresa.id,
      nombre: `BF Serv ${suffix}`,
      unidad_medida_id: unidadServicio.id
    })
    const solicitud = await SolicitudCompra.create({
      folio: `SOL-BF-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: user.id,
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      tipo: 'material',
      descripcion: 'Backfill test',
      justificacion: 'backfill',
      estado: 'aprobada'
    })
    const renglonCitado = await ConceptoSolicitud.create({
      solicitud_id: solicitud.id,
      descripcion: 'Renglón citado',
      tipo_concepto: 'producto',
      producto_id: producto.id,
      cantidad: 1,
      unidad_medida_id: unidadCitada.id
    })

    const [cotRows] = await sequelize.query(
      `INSERT INTO cotizaciones (solicitud_id, proveedor_id, numero_version, tipo_cambio_mxn, estado, created_at, updated_at)
       VALUES (${solicitud.id}, ${proveedor.id}, 1, 1, 'borrador', NOW(), NOW())`
    )
    const cotizacionId = cotRows

    try {
      await sequelize.query(
        `INSERT INTO conceptos_cotizacion (cotizacion_id, concepto_solicitud_id, descripcion, tipo_concepto, producto_id, servicio_id, unidad_medida_id, cantidad, precio_unitario, impuestos, retenciones, total, created_at, updated_at)
         VALUES
           (${cotizacionId}, ${renglonCitado.id}, 'Citado', 'producto', ${producto.id}, NULL, NULL, 1, 10, 0, 0, 10, NOW(), NOW()),
           (${cotizacionId}, NULL, 'Producto', 'producto', ${producto.id}, NULL, NULL, 1, 20, 0, 0, 20, NOW(), NOW()),
           (${cotizacionId}, NULL, 'Servicio', 'servicio', NULL, ${servicio.id}, NULL, 1, 30, 0, 0, 30, NOW(), NOW())`
      )
      const [antes] = await sequelize.query(
        `SELECT id FROM conceptos_cotizacion WHERE cotizacion_id = ${cotizacionId} ORDER BY id`
      )
      const [conceptoCitadoId, conceptoProductoId, conceptoServicioId] = antes.map((row) => row.id)

      const qi = sequelize.getQueryInterface()
      await migration.up(qi)

      const unidades = async () => {
        const [rows] = await sequelize.query(
          `SELECT id, unidad_medida_id FROM conceptos_cotizacion
           WHERE cotizacion_id = ${cotizacionId} ORDER BY id`
        )
        return rows.map((row) => Number(row.unidad_medida_id))
      }
      expect(await unidades()).toEqual([unidadCitada.id, unidadProducto.id, unidadServicio.id])

      await migration.up(qi)
      expect(await unidades()).toEqual([unidadCitada.id, unidadProducto.id, unidadServicio.id])
      expect(conceptoCitadoId).toBeDefined()
      expect(conceptoProductoId).toBeDefined()
      expect(conceptoServicioId).toBeDefined()
    } finally {
      await sequelize.query(
        `DELETE FROM conceptos_cotizacion WHERE cotizacion_id = ${cotizacionId}`
      )
      await sequelize.query(`DELETE FROM cotizaciones WHERE id = ${cotizacionId}`)
      await renglonCitado.destroy({ force: true })
      await solicitud.destroy({ force: true })
      await servicio.destroy({ force: true })
      await producto.destroy({ force: true })
      await unidadServicio.destroy({ force: true })
      await unidadProducto.destroy({ force: true })
      await unidadCitada.destroy({ force: true })
      await proveedor.destroy({ force: true })
      await PresupuestoCentroCosto.destroy({ where: { centro_costo_id: centro.id } })
      await centro.destroy({ force: true })
      await UsuarioEmpresa.destroy({ where: { usuario_id: user.id, empresa_id: empresa.id } })
      await empresa.destroy({ force: true })
      await user.destroy({ force: true })
      await rol.destroy({ force: true })
    }
  })
})
