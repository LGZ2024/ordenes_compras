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

    await ensure('presupuestos_centro_costo', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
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
      anio: { type: DataTypes.INTEGER, allowNull: false },
      mes: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 0 },
      monto_asignado: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
      monto_reservado: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      monto_comprometido: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      monto_real: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    await ensure('movimientos_presupuesto', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      presupuesto_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'presupuestos_centro_costo', key: 'id' }
      },
      orden_compra_id: { type: DataTypes.INTEGER, allowNull: true },
      tipo: {
        type: DataTypes.ENUM(
          'reservado',
          'liberacion_reserva',
          'reserva_a_compromiso',
          'comprometido',
          'liberacion_compromiso',
          'comprometido_a_real'
        ),
        allowNull: false
      },
      entidad: { type: DataTypes.STRING(40), allowNull: false },
      entidad_id: { type: DataTypes.INTEGER, allowNull: false },
      monto: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
      usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      comentario: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    await ensure('distribuciones_centro_costo', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      concepto_solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_solicitud', key: 'id', onDelete: 'CASCADE' }
      },
      centro_costo_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'centros_costos', key: 'id' }
      },
      porcentaje: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      created_by: { type: DataTypes.INTEGER, allowNull: true }
    })

    const fkExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      return Number(rows[0].n) > 0
    }
    const addFk = async (table, name, fields, refTable, refFields) => {
      if (!(await queryInterface.tableExists(table))) return
      if (await fkExists(table, name)) return
      await queryInterface.addConstraint(table, {
        fields,
        type: 'foreign key',
        name,
        references: { table: refTable, fields: refFields }
      })
    }
    const addUnique = async (table, name, fields) => {
      if (!(await queryInterface.tableExists(table))) return
      if (await fkExists(table, name)) return
      await queryInterface.addConstraint(table, {
        fields,
        type: 'unique',
        name
      })
    }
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
    const addIndex = async (table, name, cols) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `CREATE INDEX \`${name}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(', ')})`
        )
      }
    }
    const columnExists = async (table, column) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}'`
      )
      return Number(rows[0].n) > 0
    }

    // Composite FK: centro de la empresa (paridad schema)
    await addFk(
      'presupuestos_centro_costo',
      'fk_presu_centro_empresa',
      ['empresa_id', 'centro_costo_id'],
      'centros_costos',
      ['empresa_id', 'id']
    )
    // Superado por 20261217100000 (único con grupo) en esquemas migrados: no recrear el viejo
    if (!(await columnExists('presupuestos_centro_costo', 'grupo'))) {
      await addUnique('presupuestos_centro_costo', 'uq_presupuesto_centro_periodo', [
        'empresa_id',
        'centro_costo_id',
        'anio',
        'mes'
      ])
    }
    await addUnique('distribuciones_centro_costo', 'uq_distribucion_concepto_centro', [
      'concepto_solicitud_id',
      'centro_costo_id'
    ])
    await addFk('distribuciones_centro_costo', 'fk_dist_created_by', ['created_by'], 'usuarios', [
      'id'
    ])

    // ON DELETE CASCADE real (createTable references no lo aplicó en MySQL)
    const fixDistCascade = async () => {
      if (!(await queryInterface.tableExists('distribuciones_centro_costo'))) return
      const [fks] = await sequelize.query(
        `SELECT CONSTRAINT_NAME, DELETE_RULE FROM information_schema.REFERENTIAL_CONSTRAINTS
         WHERE CONSTRAINT_SCHEMA = DATABASE()
           AND TABLE_NAME = 'distribuciones_centro_costo'
           AND REFERENCED_TABLE_NAME = 'conceptos_solicitud'`
      )
      for (const fk of fks) {
        if (String(fk.DELETE_RULE).toUpperCase() !== 'CASCADE') {
          await sequelize.query(
            `ALTER TABLE distribuciones_centro_costo DROP FOREIGN KEY \`${fk.CONSTRAINT_NAME}\``
          )
          await queryInterface.addConstraint('distribuciones_centro_costo', {
            fields: ['concepto_solicitud_id'],
            type: 'foreign key',
            name: 'fk_dist_concepto_solicitud',
            references: { table: 'conceptos_solicitud', fields: ['id'] },
            onDelete: 'CASCADE'
          })
        }
      }
    }
    await fixDistCascade()

    // FK a ordenes_compra solo cuando la tabla exista (futura migración de órdenes la agrega si falta)
    if (
      (await queryInterface.tableExists('ordenes_compra')) &&
      !(await fkExists('movimientos_presupuesto', 'fk_movimiento_orden'))
    ) {
      await addFk(
        'movimientos_presupuesto',
        'fk_movimiento_orden',
        ['orden_compra_id'],
        'ordenes_compra',
        ['id']
      )
    }

    await addCheck('presupuestos_centro_costo', 'chk_presu_anio', '`anio` >= 2000')
    await addCheck('presupuestos_centro_costo', 'chk_presu_mes', '`mes` >= 0 AND `mes` <= 12')
    await addCheck('presupuestos_centro_costo', 'chk_presu_asignado', '`monto_asignado` >= 0')
    await addCheck('presupuestos_centro_costo', 'chk_presu_reservado', '`monto_reservado` >= 0')
    await addCheck(
      'presupuestos_centro_costo',
      'chk_presu_comprometido',
      '`monto_comprometido` >= 0'
    )
    await addCheck('presupuestos_centro_costo', 'chk_presu_real', '`monto_real` >= 0')
    await addCheck('movimientos_presupuesto', 'chk_mov_monto', '`monto` > 0')
    await addCheck(
      'distribuciones_centro_costo',
      'chk_dist_porcentaje',
      '`porcentaje` > 0 AND `porcentaje` <= 100'
    )
    await addIndex('movimientos_presupuesto', 'idx_movimiento_entidad', ['entidad', 'entidad_id'])
    await addIndex('movimientos_presupuesto', 'idx_movimiento_presupuesto_orden', [
      'orden_compra_id'
    ])

    // conceptos_solicitud: columnas de estimación (paridad schema)
    if (
      (await queryInterface.tableExists('conceptos_solicitud')) &&
      !(await columnExists('conceptos_solicitud', 'moneda_estimacion'))
    ) {
      await sequelize.query(
        "ALTER TABLE `conceptos_solicitud` ADD COLUMN `moneda_estimacion` CHAR(3) NOT NULL DEFAULT 'MXN' AFTER `precio_estimado`"
      )
      await addFk(
        'conceptos_solicitud',
        'fk_concepto_moneda_estimacion',
        ['moneda_estimacion'],
        'monedas',
        ['codigo']
      )
    }
    if (
      (await queryInterface.tableExists('conceptos_solicitud')) &&
      !(await columnExists('conceptos_solicitud', 'tipo_cambio_mxn_estimado'))
    ) {
      await sequelize.query(
        'ALTER TABLE `conceptos_solicitud` ADD COLUMN `tipo_cambio_mxn_estimado` DECIMAL(18,8) NOT NULL DEFAULT 1 AFTER `moneda_estimacion`'
      )
    }
    await addCheck(
      'conceptos_solicitud',
      'chk_concepto_solicitud_tipo_cambio_estimado',
      "`tipo_cambio_mxn_estimado` > 0 AND (`moneda_estimacion` <> 'MXN' OR `tipo_cambio_mxn_estimado` = 1)"
    )

    // Backfill idempotente: conceptos sin reparto -> 100% al centro de su solicitud
    if (
      (await queryInterface.tableExists('conceptos_solicitud')) &&
      (await queryInterface.tableExists('distribuciones_centro_costo'))
    ) {
      await sequelize.query(
        `INSERT INTO distribuciones_centro_costo (concepto_solicitud_id, centro_costo_id, porcentaje, created_at)
         SELECT cs.id, sc.centro_costo_id, 100, NOW()
         FROM conceptos_solicitud cs
         JOIN solicitudes_compra sc ON sc.id = cs.solicitud_id
         WHERE NOT EXISTS (
           SELECT 1 FROM distribuciones_centro_costo d WHERE d.concepto_solicitud_id = cs.id
         )`
      )
    }

    for (const table of ['presupuestos_centro_costo']) {
      if (!(await queryInterface.tableExists(table))) continue
      const [rows] = await sequelize.query(
        `SHOW COLUMNS FROM \`${table}\` WHERE Field = 'updated_at'`
      )
      if (rows.length > 0 && !String(rows[0].Extra).toLowerCase().includes('on update')) {
        await sequelize.query(withUpdatedAt(table))
      }
    }
  },

  async down() {
    // up() usa guards tableExists: puede omitir tablas/columnas preexistentes,
    // por lo que down() no puede probar propiedad de lo que borraría.
    // Fail-closed: rollback manual explícito, nunca DROP ciego (auditoría2026-12-11).
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
