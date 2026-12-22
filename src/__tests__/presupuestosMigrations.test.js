import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { Empresa } from '../models/empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Usuario } from '../models/usuarios.js'
import { Rol } from '../models/roles.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { Producto } from '../models/productos.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import migration from '../db/migrations/20261210000002-create-presupuestos.cjs'
import grupoMigration from '../db/migrations/20261217100000-add-grupo-presupuestos.cjs'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('presupuestos migration', () => {
  it('creates the three presupuestos tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'presupuestos_centro_costo',
        'movimientos_presupuesto',
        'distribuciones_centro_costo'
      ])
    )
  })

  it('adds estimacion columns and CHECKs to conceptos_solicitud', async () => {
    const [cols] = await sequelize.query(
      "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_solicitud' AND COLUMN_NAME IN ('moneda_estimacion','tipo_cambio_mxn_estimado')"
    )
    expect(cols.map((c) => c.COLUMN_NAME).sort()).toEqual([
      'moneda_estimacion',
      'tipo_cambio_mxn_estimado'
    ])

    const [tcCheck] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_NAME = 'chk_concepto_solicitud_tipo_cambio_estimado'"
    )
    expect(Number(tcCheck[0].n)).toBe(1)
  })

  it('enforces schema CHECKs on the new tables', async () => {
    const [checks] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME IN ('presupuestos_centro_costo','movimientos_presupuesto','distribuciones_centro_costo')"
    )
    expect(Number(checks[0].n)).toBeGreaterThanOrEqual(8)

    setupAssociations()
    await expect(
      sequelize.query(
        "INSERT INTO movimientos_presupuesto (presupuesto_id, tipo, entidad, entidad_id, monto, usuario_id, created_at) VALUES (1, 'reservado', 'solicitud', 1, 0, 1, NOW())"
      )
    ).rejects.toThrow()
  })

  it('backfills default distributions idempotently', async () => {
    await backfillCase()
  })

  it('keeps cascade rule, composite FK, period unique and created_by FK', async () => {
    const [cascade] = await sequelize.query(
      "SELECT DELETE_RULE FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'distribuciones_centro_costo' AND REFERENCED_TABLE_NAME = 'conceptos_solicitud'"
    )
    expect(String(cascade[0].DELETE_RULE).toUpperCase()).toBe('CASCADE')

    const [composite] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'presupuestos_centro_costo' AND CONSTRAINT_NAME = 'fk_presu_centro_empresa'"
    )
    expect(Number(composite[0].n)).toBe(2)

    const [uniq] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'presupuestos_centro_costo' AND INDEX_NAME = 'uq_presupuesto_centro_periodo_grupo'"
    )
    expect(Number(uniq[0].n)).toBeGreaterThan(0)

    const [createdBy] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'distribuciones_centro_costo' AND CONSTRAINT_NAME = 'fk_dist_created_by'"
    )
    expect(Number(createdBy[0].n)).toBe(1)
  })

  it('down() refuses destructive rollback when ownership cannot be proven', async () => {
    // up() usa guards tableExists → puede omitir tablas preexistentes; down() jamás
    // debe DROP objetos cuya propiedad no conoce (auditoría: pérdida de datos)
    const dropped = []
    const stub = {
      tableExists: async () => true,
      dropTable: async (name) => {
        dropped.push(name)
      },
      sequelize: { query: async () => [[], []] }
    }
    await expect(migration.down(stub)).rejects.toThrow(/rollback manual/i)
    expect(dropped).toHaveLength(0)
  })
})

const backfillCase = async () => {
  setupAssociations()
  const suffix = Date.now()
  const rol = await Rol.create({ nombre: `premig-${suffix}` })
  const user = await Usuario.create({
    nombre_completo: 'Presu Migration',
    usuario: `premig-${suffix}`,
    password: 'Secret123!',
    rol_id: rol.id
  })
  const empresa = await Empresa.create({ nombre: `PresuMig Emp ${suffix}` })
  const centro = await CentroCosto.create({
    empresa_id: empresa.id,
    clave: `PM${suffix % 10000}`,
    nombre: `PresuMig Centro ${suffix}`
  })
  await PresupuestoCentroCosto.create({
    empresa_id: empresa.id,
    centro_costo_id: centro.id,
    anio: 2026,
    mes: 0,
    grupo: '',
    monto_asignado: 10000000
  })
  const unidad = await UnidadMedida.create({
    codigo: `PMU${suffix % 10000000}`,
    nombre: `Unidad PresuMig ${suffix}`
  })
  const producto = await Producto.create({
    empresa_id: empresa.id,
    nombre: `PresuMig Prod ${suffix}`,
    clasificacion: 'P',
    unidad_medida_id: unidad.id
  })
  await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
  const solicitud = await SolicitudCompra.create({
    folio: `SOL-PM-${suffix}`,
    fecha_solicitud: '2026-12-10',
    solicitante_id: user.id,
    empresa_id: empresa.id,
    centro_costo_id: centro.id,
    tipo: 'material',
    descripcion: 'Presu migration test',
    justificacion: 'migration pin',
    estado: 'pendiente_revision'
  })
  const [conceptoId] = await sequelize.query(
    `INSERT INTO conceptos_solicitud
       (solicitud_id, tipo_concepto, producto_id, descripcion, cantidad, precio_estimado, created_at, updated_at)
       VALUES (${solicitud.id}, 'producto', ${producto.id}, 'Renglón backfill', 1, 10, NOW(), NOW())`
  )

  try {
    await migration.up(sequelize.getQueryInterface())
    const [dist] = await sequelize.query(
      `SELECT porcentaje, centro_costo_id FROM distribuciones_centro_costo WHERE concepto_solicitud_id = ${conceptoId}`
    )
    expect(dist).toHaveLength(1)
    expect(Number(dist[0].porcentaje)).toBe(100)
    expect(Number(dist[0].centro_costo_id)).toBe(centro.id)

    await migration.up(sequelize.getQueryInterface())
    const [dist2] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM distribuciones_centro_costo WHERE concepto_solicitud_id = ${conceptoId}`
    )
    expect(Number(dist2[0].n)).toBe(1)
    // La migración histórica recrea el índice único viejo; la de grupo lo vuelve a retirar
    await grupoMigration.up(sequelize.getQueryInterface())
  } finally {
    await sequelize.query(
      `DELETE FROM distribuciones_centro_costo WHERE concepto_solicitud_id = ${conceptoId}`
    )
    await sequelize.query(`DELETE FROM conceptos_solicitud WHERE id = ${conceptoId}`)
    await solicitud.destroy({ force: true })
    await producto.destroy({ force: true })
    await unidad.destroy({ force: true })
    await PresupuestoCentroCosto.destroy({ where: { centro_costo_id: centro.id } })
    await centro.destroy({ force: true })
    await empresa.destroy({ force: true })
    await UsuarioEmpresa.destroy({
      where: { usuario_id: user.id, empresa_id: empresa.id }
    })
    await user.destroy({ force: true })
    await rol.destroy({ force: true })
  }
}
