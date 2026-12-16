const { DataTypes } = require('sequelize')

const withUpdatedAt = (table) =>
  'ALTER TABLE `' +
  table +
  '` MODIFY `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const ensure = async (name, definition) => {
      if (await queryInterface.tableExists(name)) {
        console.log(`⚠️  Tabla ${name} ya existe — se omite`)
        return false
      }
      await queryInterface.createTable(name, definition)
      return true
    }

    await ensure('solicitudes_compra', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      folio: { type: DataTypes.STRING(30), allowNull: false },
      fecha_solicitud: { type: DataTypes.DATEONLY, allowNull: false },
      solicitante_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      empresa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'empresas', key: 'id' }
      },
      centro_costo_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'centros_costos', key: 'id' }
      },
      tipo: {
        type: DataTypes.ENUM('material', 'servicio'),
        allowNull: false
      },
      descripcion: { type: DataTypes.TEXT, allowNull: false },
      justificacion: { type: DataTypes.TEXT, allowNull: false },
      fecha_requerida: { type: DataTypes.DATEONLY, allowNull: true },
      estado: {
        type: DataTypes.ENUM(
          'pendiente_revision',
          'aprobada',
          'rechazada',
          'en_cotizacion',
          'proveedor_seleccionado',
          'orden_generada',
          'enviada_proveedor',
          'completada'
        ),
        allowNull: false,
        defaultValue: 'pendiente_revision'
      },
      autorizado_por: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      },
      fecha_autorizacion: { type: DataTypes.DATE, allowNull: true },
      motivo_rechazo: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      deleted_at: { type: DataTypes.DATE, allowNull: true },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      },
      updated_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      },
      deleted_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      }
    })

    await ensure('conceptos_solicitud', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'solicitudes_compra', key: 'id' },
        onDelete: 'CASCADE'
      },
      descripcion: { type: DataTypes.TEXT, allowNull: false },
      cantidad: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      unidad_medida_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'unidades_medida', key: 'id' }
      },
      precio_estimado: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      deleted_at: { type: DataTypes.DATE, allowNull: true },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      },
      updated_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      },
      deleted_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' }
      }
    })

    await ensure('solicitud_aprobaciones', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'solicitudes_compra', key: 'id' },
        onDelete: 'CASCADE'
      },
      nivel: { type: DataTypes.SMALLINT, allowNull: false },
      aprobador_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      estado: {
        type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada'),
        allowNull: false,
        defaultValue: 'pendiente'
      },
      fecha_decision: { type: DataTypes.DATE, allowNull: true },
      comentario: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    await ensure('historial_estados', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      entidad: { type: DataTypes.STRING(40), allowNull: false },
      entidad_id: { type: DataTypes.INTEGER, allowNull: false },
      estado_anterior: { type: DataTypes.STRING(50), allowNull: true },
      estado_nuevo: { type: DataTypes.STRING(50), allowNull: false },
      usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      comentario: { type: DataTypes.TEXT, allowNull: true },
      fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    // Composite FKs (schema)
    const addNamedFolioIndex = async () => {
      if (!(await queryInterface.tableExists('solicitudes_compra'))) return
      const [rows] = await sequelize.query(
        "SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra' AND INDEX_NAME = 'uq_solicitudes_folio'"
      )
      if (Number(rows[0].n) === 0) {
        await queryInterface.addIndex('solicitudes_compra', ['folio'], {
          name: 'uq_solicitudes_folio',
          unique: true
        })
        const [autoIdx] = await sequelize.query(
          "SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra' AND INDEX_NAME = 'folio'"
        )
        if (Number(autoIdx[0].n) > 0) {
          await sequelize.query('ALTER TABLE `solicitudes_compra` DROP INDEX `folio`')
        }
      }
    }
    await addNamedFolioIndex()

    const addNamedAprobacionIndex = async () => {
      if (!(await queryInterface.tableExists('solicitud_aprobaciones'))) return
      const [rows] = await sequelize.query(
        "SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitud_aprobaciones' AND INDEX_NAME = 'uq_solicitud_aprobacion_nivel'"
      )
      if (Number(rows[0].n) === 0) {
        await queryInterface.addIndex('solicitud_aprobaciones', ['solicitud_id', 'nivel'], {
          name: 'uq_solicitud_aprobacion_nivel',
          unique: true
        })
      }
    }
    await addNamedAprobacionIndex()

    const addCompositeFk = async (table, name, fields, refTable, refFields) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await queryInterface.addConstraint(table, {
          fields,
          type: 'foreign key',
          name,
          references: { table: refTable, fields: refFields }
        })
      }
    }
    await addCompositeFk(
      'solicitudes_compra',
      'fk_solicitudes_usuario_empresa',
      ['solicitante_id', 'empresa_id'],
      'usuario_empresas',
      ['usuario_id', 'empresa_id']
    )
    await addCompositeFk(
      'solicitudes_compra',
      'fk_solicitudes_empresa_centro',
      ['empresa_id', 'centro_costo_id'],
      'centros_costos',
      ['empresa_id', 'id']
    )

    // Indexes
    const [histIdx] = await sequelize.query(
      "SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'historial_estados' AND INDEX_NAME = 'idx_historial_entidad'"
    )
    if (Number(histIdx[0].n) === 0) {
      await queryInterface.addIndex('historial_estados', ['entidad', 'entidad_id'], {
        name: 'idx_historial_entidad'
      })
    }

    // CHECKs
    const addCheck = async (table, name, clause) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${name}\` CHECK (${clause})`
        )
      }
    }
    await addCheck('conceptos_solicitud', 'chk_cs_cantidad', '`cantidad` >= 0')
    await addCheck(
      'conceptos_solicitud',
      'chk_cs_precio',
      '`precio_estimado` IS NULL OR `precio_estimado` >= 0'
    )
    await addCheck('solicitud_aprobaciones', 'chk_sa_nivel', '`nivel` > 0')

    // ON UPDATE
    for (const table of ['solicitudes_compra', 'conceptos_solicitud', 'solicitud_aprobaciones']) {
      if (!(await queryInterface.tableExists(table))) continue
      const [rows] = await sequelize.query(
        `SHOW COLUMNS FROM \`${table}\` WHERE Field = 'updated_at'`
      )
      if (rows.length > 0 && !String(rows[0].Extra).toLowerCase().includes('on update')) {
        await sequelize.query(withUpdatedAt(table))
      }
    }
  },

  async down(queryInterface) {
    const dropIfExists = async (name) => {
      if (await queryInterface.tableExists(name)) {
        await queryInterface.dropTable(name)
      }
    }
    await dropIfExists('historial_estados')
    await dropIfExists('solicitud_aprobaciones')
    await dropIfExists('conceptos_solicitud')
    await dropIfExists('solicitudes_compra')
  }
}
