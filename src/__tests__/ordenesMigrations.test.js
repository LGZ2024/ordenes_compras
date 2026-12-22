import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { Empresa } from '../models/empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Usuario } from '../models/usuarios.js'
import { Rol } from '../models/roles.js'
import { Proveedor } from '../models/proveedores.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import migration from '../db/migrations/20261211000000-create-ordenes.cjs'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('ordenes migration', () => {
  it('creates the four order tables (orden_documentos llega con adjuntos)', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'ordenes_compra',
        'orden_aprobaciones',
        'conceptos_orden_compra',
        'conceptos_orden_impuestos'
      ])
    )
    expect(tables).toContain('orden_documentos')
  })

  it('enforces generated active-quote unique, composite FKs and math CHECKs', async () => {
    const [genCol] = await sequelize.query(
      "SELECT EXTRA FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ordenes_compra' AND COLUMN_NAME = 'cotizacion_orden_activa'"
    )
    expect(String(genCol[0].EXTRA).toLowerCase()).toContain('generated')

    const [activeIdx] = await sequelize.query(
      "SHOW INDEX FROM ordenes_compra WHERE Key_name = 'uq_orden_cotizacion_activa'"
    )
    expect(activeIdx.length).toBeGreaterThan(0)

    const [compFk] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ordenes_compra' AND CONSTRAINT_NAME = 'fk_orden_cotizacion' AND REFERENCED_TABLE_NAME = 'cotizaciones'"
    )
    expect(Number(compFk[0].n)).toBe(3)

    const [checks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME IN ('ordenes_compra','conceptos_orden_compra','conceptos_orden_impuestos')"
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(8)

    const [folioIdx] = await sequelize.query(
      "SHOW INDEX FROM ordenes_compra WHERE Key_name = 'uq_ordenes_folio'"
    )
    expect(folioIdx.length).toBeGreaterThan(0)

    // segunda orden activa para la misma cotizacion -> rechazada por unique generada
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `ormig-${suffix}` })
    const user = await Usuario.create({
      nombre_completo: 'Orden Migration',
      usuario: `ormig-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `Ormig Emp ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `OM${suffix % 10000}`,
      nombre: `Ormig Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const proveedor = await Proveedor.create({ razon_social: `Ormig Prov ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
    const solicitud = await SolicitudCompra.create({
      folio: `SOL-OM-${suffix}`,
      fecha_solicitud: '2026-12-11',
      solicitante_id: user.id,
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      tipo: 'material',
      descripcion: 'Orden migration test',
      justificacion: 'migration pin',
      estado: 'proveedor_seleccionado'
    })
    const [cotInsertId] = await sequelize.query(
      `INSERT INTO cotizaciones (solicitud_id, proveedor_id, numero_version, tipo_cambio_mxn, estado, created_at, updated_at)
       VALUES (${solicitud.id}, ${proveedor.id}, 1, 1, 'seleccionada', NOW(), NOW())`
    )

    try {
      await sequelize.query(
        `INSERT INTO ordenes_compra (folio, solicitud_id, proveedor_id, cotizacion_id, fecha_orden, moneda, tipo_cambio_mxn, estado, elaborado_por, created_at, updated_at)
         VALUES ('OM-1-${suffix}', ${solicitud.id}, ${proveedor.id}, ${cotInsertId}, '2026-12-11', 'MXN', 1, 'borrador', ${user.id}, NOW(), NOW())`
      )
      await expect(
        sequelize.query(
          `INSERT INTO ordenes_compra (folio, solicitud_id, proveedor_id, cotizacion_id, fecha_orden, moneda, tipo_cambio_mxn, estado, elaborado_por, created_at, updated_at)
           VALUES ('OM-2-${suffix}', ${solicitud.id}, ${proveedor.id}, ${cotInsertId}, '2026-12-11', 'MXN', 1, 'borrador', ${user.id}, NOW(), NOW())`
        )
      ).rejects.toThrow()
    } finally {
      await sequelize.query(`DELETE FROM ordenes_compra WHERE solicitud_id = ${solicitud.id}`)
      await sequelize.query(`DELETE FROM cotizaciones WHERE solicitud_id = ${solicitud.id}`)
      await solicitud.destroy({ force: true })
      await proveedor.destroy({ force: true })
      await PresupuestoCentroCosto.destroy({ where: { centro_costo_id: centro.id } })
      await centro.destroy({ force: true })
      await empresa.destroy({ force: true })
      await UsuarioEmpresa.destroy({ where: { usuario_id: user.id } })
      await user.destroy({ force: true })
      await rol.destroy({ force: true })
    }
  })

  it('up() is idempotent on a second run', async () => {
    await migration.up(sequelize.getQueryInterface())
    await migration.up(sequelize.getQueryInterface())
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(expect.arrayContaining(['ordenes_compra']))
  })
})
