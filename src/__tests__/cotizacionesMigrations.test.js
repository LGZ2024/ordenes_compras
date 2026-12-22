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

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('cotizaciones migration', () => {
  it('creates the three cotizaciones tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'cotizaciones',
        'conceptos_cotizacion',
        'conceptos_cotizacion_impuestos'
      ])
    )
  })

  it('enforces math CHECKs and the generated single-selection unique', async () => {
    const [checks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME IN ('cotizaciones','conceptos_cotizacion','conceptos_cotizacion_impuestos')"
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(15)

    const [genCol] = await sequelize.query(
      "SELECT EXTRA FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cotizaciones' AND COLUMN_NAME = 'cotizacion_seleccionada_solicitud'"
    )
    expect(genCol[0].EXTRA.toLowerCase()).toContain('generated')

    const [selIdx] = await sequelize.query(
      "SHOW INDEX FROM cotizaciones WHERE Key_name = 'uq_cotizacion_seleccionada_solicitud'"
    )
    expect(selIdx.length).toBeGreaterThan(0)

    // Unique real: solicitud + proveedor + versión (sin id en la llave)
    const [verIdx] = await sequelize.query(
      `SELECT COLUMN_NAME FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cotizaciones'
         AND INDEX_NAME = 'uq_cotizacion_solicitud_proveedor_version'
       ORDER BY SEQ_IN_INDEX`
    )
    expect(verIdx.map((c) => c.COLUMN_NAME)).toEqual([
      'solicitud_id',
      'proveedor_id',
      'numero_version'
    ])

    // One selected per solicitud is enforced by the DB itself
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `cotmig-${suffix}` })
    const user = await Usuario.create({
      nombre_completo: 'Cot Migration',
      usuario: `cotmig-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `CotMig Emp ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `CM${suffix % 10000}`,
      nombre: `CotMig Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const proveedor = await Proveedor.create({ razon_social: `CotMig Prov ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
    const solicitud = await SolicitudCompra.create({
      folio: `SOL-CM-${suffix}`,
      fecha_solicitud: '2026-12-10',
      solicitante_id: user.id,
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      tipo: 'material',
      descripcion: 'Cot migration test',
      justificacion: 'migration pin',
      estado: 'aprobada'
    })

    try {
      await sequelize.query(
        `INSERT INTO cotizaciones (solicitud_id, proveedor_id, numero_version, tipo_cambio_mxn, estado, created_at, updated_at)
         VALUES (${solicitud.id}, ${proveedor.id}, 1, 1, 'seleccionada', NOW(), NOW())`
      )
      const [sel] = await sequelize.query(
        `SELECT cotizacion_seleccionada_solicitud FROM cotizaciones WHERE solicitud_id = ${solicitud.id}`
      )
      expect(Number(sel[0].cotizacion_seleccionada_solicitud)).toBe(solicitud.id)

      await expect(
        sequelize.query(
          `INSERT INTO cotizaciones (solicitud_id, proveedor_id, numero_version, tipo_cambio_mxn, estado, created_at, updated_at)
           VALUES (${solicitud.id}, ${proveedor.id}, 1, 1, 'seleccionada', NOW(), NOW())`
        )
      ).rejects.toThrow()
    } finally {
      await sequelize.query(`DELETE FROM cotizaciones WHERE solicitud_id = ${solicitud.id}`)
      await solicitud.destroy({ force: true })
      await proveedor.destroy({ force: true })
      await PresupuestoCentroCosto.destroy({ where: { centro_costo_id: centro.id } })
      await centro.destroy({ force: true })
      await empresa.destroy({ force: true })
      await user.destroy({ force: true })
      await rol.destroy({ force: true })
    }
  })
})
