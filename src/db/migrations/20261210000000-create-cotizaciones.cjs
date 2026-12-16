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

    await ensure('cotizaciones', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'solicitudes_compra', key: 'id' }
      },
      proveedor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'proveedores', key: 'id' }
      },
      numero_version: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 1 },
      cotizacion_anterior_id: { type: DataTypes.INTEGER, allowNull: true },
      numero_cotizacion: { type: DataTypes.STRING(50), allowNull: true },
      fecha_cotizacion: { type: DataTypes.DATEONLY, allowNull: true },
      fecha_vigencia: { type: DataTypes.DATEONLY, allowNull: true },
      dias_entrega: { type: DataTypes.INTEGER, allowNull: true },
      condicion_pago_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'condiciones_pago', key: 'id' }
      },
      moneda: {
        type: DataTypes.CHAR(3),
        allowNull: false,
        defaultValue: 'MXN',
        references: { model: 'monedas', key: 'codigo' }
      },
      tipo_cambio_mxn: { type: DataTypes.DECIMAL(18, 8), allowNull: false },
      subtotal: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      impuestos: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      retenciones: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      estado: {
        type: DataTypes.ENUM('borrador', 'recibida', 'seleccionada', 'rechazada'),
        allowNull: false,
        defaultValue: 'borrador'
      },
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

    await ensure('conceptos_cotizacion', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      cotizacion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'cotizaciones', key: 'id' }
      },
      concepto_solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'conceptos_solicitud', key: 'id' }
      },
      descripcion: { type: DataTypes.TEXT, allowNull: false },
      unidad_medida_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'unidades_medida', key: 'id' }
      },
      cantidad: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      precio_unitario: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      impuestos: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      retenciones: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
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

    await ensure('conceptos_cotizacion_impuestos', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      concepto_cotizacion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_cotizacion', key: 'id' },
        onDelete: 'CASCADE'
      },
      codigo_impuesto: { type: DataTypes.STRING(10), allowNull: false },
      tipo_impuesto: {
        type: DataTypes.ENUM('traslado', 'retencion'),
        allowNull: false
      },
      tipo_factor: {
        type: DataTypes.ENUM('tasa', 'cuota', 'exento'),
        allowNull: false
      },
      tasa_cuota: { type: DataTypes.DECIMAL(18, 8), allowNull: true },
      base: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      importe: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    // ---- cotizaciones: generated column + uniques + composite self-FK + CHECKs ----
    const addGenerated = async () => {
      if (!(await queryInterface.tableExists('cotizaciones'))) return
      const [cols] = await sequelize.query(
        "SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cotizaciones' AND COLUMN_NAME = 'cotizacion_seleccionada_solicitud'"
      )
      if (Number(cols[0].n) === 0) {
        await sequelize.query(
          "ALTER TABLE `cotizaciones` ADD COLUMN `cotizacion_seleccionada_solicitud` INT GENERATED ALWAYS AS (CASE WHEN `estado` = 'seleccionada' AND `deleted_at` IS NULL THEN `solicitud_id` ELSE NULL END) STORED"
        )
      }
      const [idx] = await sequelize.query(
        "SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cotizaciones' AND INDEX_NAME = 'uq_cotizacion_seleccionada_solicitud'"
      )
      if (Number(idx[0].n) === 0) {
        await sequelize.query(
          'CREATE UNIQUE INDEX `uq_cotizacion_seleccionada_solicitud` ON `cotizaciones` (`cotizacion_seleccionada_solicitud`)'
        )
      }
    }
    await addGenerated()

    const addNamedIndex = async (table, name, cols) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `CREATE UNIQUE INDEX \`${name}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(', ')})`
        )
      }
    }
    await addNamedIndex('cotizaciones', 'uq_cotizacion_solicitud_proveedor', [
      'id',
      'solicitud_id',
      'proveedor_id'
    ])
    await addNamedIndex('cotizaciones', 'uq_cotizacion_version_hija', ['cotizacion_anterior_id'])
    await addNamedIndex('conceptos_cotizacion', 'uq_cotizacion_concepto_solicitud', [
      'cotizacion_id',
      'concepto_solicitud_id'
    ])
    await addNamedIndex('conceptos_cotizacion', 'uq_concepto_cotizacion_id', [
      'id',
      'cotizacion_id'
    ])
    await addNamedIndex('conceptos_cotizacion_impuestos', 'uq_impuesto_cotizacion_concepto', [
      'concepto_cotizacion_id',
      'codigo_impuesto',
      'tipo_impuesto',
      'tipo_factor'
    ])

    const fkExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      return Number(rows[0].n) > 0
    }
    if (
      (await queryInterface.tableExists('cotizaciones')) &&
      !(await fkExists('cotizaciones', 'fk_cotizacion_version'))
    ) {
      await queryInterface.addConstraint('cotizaciones', {
        fields: ['cotizacion_anterior_id', 'solicitud_id', 'proveedor_id'],
        type: 'foreign key',
        name: 'fk_cotizacion_version',
        references: { table: 'cotizaciones', fields: ['id', 'solicitud_id', 'proveedor_id'] }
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

    await addCheck('cotizaciones', 'chk_cot_subtotal', '`subtotal` >= 0')
    await addCheck('cotizaciones', 'chk_cot_impuestos', '`impuestos` >= 0')
    await addCheck('cotizaciones', 'chk_cot_retenciones', '`retenciones` >= 0')
    await addCheck('cotizaciones', 'chk_cot_total', '`total` >= 0')
    await addCheck(
      'cotizaciones',
      'chk_cot_total_formula',
      '`total` = `subtotal` + `impuestos` - `retenciones`'
    )
    await addCheck('cotizaciones', 'chk_cot_tipo_cambio', '`tipo_cambio_mxn` > 0')
    await addCheck('cotizaciones', 'chk_cot_numero_version', '`numero_version` >= 1')
    await addCheck(
      'cotizaciones',
      'chk_cot_version_pair',
      '(`cotizacion_anterior_id` IS NULL AND `numero_version` = 1) OR (`cotizacion_anterior_id` IS NOT NULL AND `numero_version` > 1)'
    )
    await addCheck('cotizaciones', 'chk_cot_moneda', "`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1")

    await addCheck('conceptos_cotizacion', 'chk_cc_cantidad', '`cantidad` >= 0')
    await addCheck('conceptos_cotizacion', 'chk_cc_precio', '`precio_unitario` >= 0')
    await addCheck('conceptos_cotizacion', 'chk_cc_impuestos', '`impuestos` >= 0')
    await addCheck('conceptos_cotizacion', 'chk_cc_retenciones', '`retenciones` >= 0')
    await addCheck('conceptos_cotizacion', 'chk_cc_total', '`total` >= 0')
    await addCheck(
      'conceptos_cotizacion',
      'chk_cc_total_formula',
      '`total` = ROUND((`cantidad` * `precio_unitario`) + `impuestos` - `retenciones`, 4)'
    )

    await addCheck(
      'conceptos_cotizacion_impuestos',
      'chk_ci_codigo',
      'CHAR_LENGTH(TRIM(`codigo_impuesto`)) > 0'
    )
    await addCheck('conceptos_cotizacion_impuestos', 'chk_ci_base', '`base` >= 0')
    await addCheck('conceptos_cotizacion_impuestos', 'chk_ci_importe', '`importe` >= 0')
    await addCheck(
      'conceptos_cotizacion_impuestos',
      'chk_ci_math',
      "(`tipo_factor` = 'tasa' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0 AND `importe` = ROUND(`base` * `tasa_cuota` / 100, 4)) OR (`tipo_factor` = 'cuota' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0 AND `importe` = ROUND(`base` * `tasa_cuota`, 4)) OR (`tipo_factor` = 'exento' AND `tasa_cuota` IS NULL AND `importe` = 0)"
    )

    // ON UPDATE
    for (const table of [
      'cotizaciones',
      'conceptos_cotizacion',
      'conceptos_cotizacion_impuestos'
    ]) {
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
    await dropIfExists('conceptos_cotizacion_impuestos')
    await dropIfExists('conceptos_cotizacion')
    await dropIfExists('cotizaciones')
  }
}
