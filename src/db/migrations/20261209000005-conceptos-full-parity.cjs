module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize

    const columnExists = async (table, column) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}'`
      )
      return Number(rows[0].n) > 0
    }

    const addColumn = async (table, name, definition) => {
      if (!(await queryInterface.tableExists(table))) return
      if (!(await columnExists(table, name))) {
        await queryInterface.addColumn(table, name, definition)
      }
    }

    const fkExists = async (table, column) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}' AND REFERENCED_TABLE_NAME IS NOT NULL`
      )
      return Number(rows[0].n) > 0
    }

    const addFk = async (table, column, refTable, refColumn, name) => {
      if (!(await queryInterface.tableExists(table))) return
      if (!(await columnExists(table, column))) return
      if (await fkExists(table, column)) return
      await sequelize.query(
        `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${name}\` FOREIGN KEY (\`${column}\`) REFERENCES \`${refTable}\` (\`${refColumn}\`)`
      )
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

    const { DataTypes } = require('sequelize')
    const enumTipo = { type: DataTypes.ENUM('producto', 'servicio'), allowNull: true }

    // --- conceptos_solicitud: FKs + CHECKs que el CREATE no traía (sección ALTER del schema) ---
    await addFk('conceptos_solicitud', 'producto_id', 'productos', 'id', 'fk_cs_producto')
    await addFk('conceptos_solicitud', 'servicio_id', 'servicios', 'id', 'fk_cs_servicio')
    await addFk('conceptos_solicitud', 'moneda_estimacion', 'monedas', 'codigo', 'fk_cs_moneda')
    await addCheck(
      'conceptos_solicitud',
      'chk_concepto_solicitud_tipo_cambio_estimado',
      "`tipo_cambio_mxn_estimado` > 0 AND (`moneda_estimacion` <> 'MXN' OR `tipo_cambio_mxn_estimado` = 1)"
    )
    await addCheck(
      'conceptos_solicitud',
      'chk_concepto_solicitud_catalogo',
      "(`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL) OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)"
    )

    // --- conceptos_cotizacion: paridad con el ALTER del schema ---
    await addColumn('conceptos_cotizacion', 'tipo_concepto', enumTipo)
    await addColumn('conceptos_cotizacion', 'producto_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    })
    await addColumn('conceptos_cotizacion', 'servicio_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    })
    await addFk('conceptos_cotizacion', 'producto_id', 'productos', 'id', 'fk_cc_producto')
    await addFk('conceptos_cotizacion', 'servicio_id', 'servicios', 'id', 'fk_cc_servicio')
    await addCheck(
      'conceptos_cotizacion',
      'chk_concepto_cotizacion_catalogo',
      "(`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL) OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)"
    )

    // --- conceptos_orden_compra: paridad con el ALTER del schema ---
    await addColumn('conceptos_orden_compra', 'tipo_concepto', enumTipo)
    await addColumn('conceptos_orden_compra', 'producto_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    })
    await addColumn('conceptos_orden_compra', 'servicio_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    })
    await addFk('conceptos_orden_compra', 'producto_id', 'productos', 'id', 'fk_co_producto')
    await addFk('conceptos_orden_compra', 'servicio_id', 'servicios', 'id', 'fk_co_servicio')
    await addCheck(
      'conceptos_orden_compra',
      'chk_concepto_orden_catalogo',
      "(`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL) OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)"
    )
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize
    const dropCheck = async (table, name) => {
      await sequelize.query(`ALTER TABLE \`${table}\` DROP CHECK IF EXISTS \`${name}\``)
    }
    const dropFk = async (table, name) => {
      await sequelize.query(`ALTER TABLE \`${table}\` DROP FOREIGN KEY IF EXISTS \`${name}\``)
    }
    await dropCheck('conceptos_orden_compra', 'chk_concepto_orden_catalogo')
    await dropFk('conceptos_orden_compra', 'fk_co_servicio')
    await dropFk('conceptos_orden_compra', 'fk_co_producto')
    await queryInterface.removeColumn('conceptos_orden_compra', 'servicio_id').catch(() => {})
    await queryInterface.removeColumn('conceptos_orden_compra', 'producto_id').catch(() => {})
    await queryInterface.removeColumn('conceptos_orden_compra', 'tipo_concepto').catch(() => {})

    await dropCheck('conceptos_cotizacion', 'chk_concepto_cotizacion_catalogo')
    await dropFk('conceptos_cotizacion', 'fk_cc_servicio')
    await dropFk('conceptos_cotizacion', 'fk_cc_producto')
    await queryInterface.removeColumn('conceptos_cotizacion', 'servicio_id').catch(() => {})
    await queryInterface.removeColumn('conceptos_cotizacion', 'producto_id').catch(() => {})
    await queryInterface.removeColumn('conceptos_cotizacion', 'tipo_concepto').catch(() => {})

    await dropCheck('conceptos_solicitud', 'chk_concepto_solicitud_catalogo')
    await dropCheck('conceptos_solicitud', 'chk_concepto_solicitud_tipo_cambio_estimado')
    await dropFk('conceptos_solicitud', 'fk_cs_moneda')
    await dropFk('conceptos_solicitud', 'fk_cs_servicio')
    await dropFk('conceptos_solicitud', 'fk_cs_producto')
  }
}
