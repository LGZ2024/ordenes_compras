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

    const constraintExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      return Number(rows[0].n) > 0
    }
    const addUnique = async (table, name, fields) => {
      if (!(await queryInterface.tableExists(table))) return
      if (await constraintExists(table, name)) return
      await queryInterface.addConstraint(table, { fields, type: 'unique', name })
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

    const createdMovimientos = await ensure('movimientos_inventario', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      almacen_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'almacenes', key: 'id' }
      },
      producto_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'productos', key: 'id' }
      },
      tipo: {
        type: DataTypes.ENUM(
          'entrada',
          'salida',
          'ajuste_positivo',
          'ajuste_negativo',
          'devolucion_proveedor'
        ),
        allowNull: false
      },
      cantidad: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
      costo_unitario_mxn: { type: DataTypes.DECIMAL(14, 4), allowNull: true },
      concepto_recepcion_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'conceptos_recepcion', key: 'id' }
      },
      // Sin FK: la tabla solicitudes_inventario_detalle aun no existe (modulo fase 2).
      solicitud_inventario_detalle_id: { type: DataTypes.INTEGER, allowNull: true },
      etapa_solicitud: {
        type: DataTypes.ENUM('surtido', 'recepcion_traspaso'),
        allowNull: true
      },
      usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      comentario: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    const createdExistencias = await ensure('inventario_existencias', {
      almacen_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'almacenes', key: 'id' }
      },
      producto_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'productos', key: 'id' }
      },
      cantidad_existente: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    if (createdExistencias) await sequelize.query(withUpdatedAt('inventario_existencias'))

    await addUnique('movimientos_inventario', 'uq_movimiento_inventario_recepcion', [
      'concepto_recepcion_id'
    ])
    await addUnique('movimientos_inventario', 'uq_movimiento_inventario_solicitud_etapa', [
      'solicitud_inventario_detalle_id',
      'etapa_solicitud'
    ])
    await addIndex('movimientos_inventario', 'idx_movimientos_almacen_producto', [
      'almacen_id',
      'producto_id'
    ])
    await addCheck('movimientos_inventario', 'chk_movinv_cantidad', '`cantidad` > 0')
    await addCheck(
      'inventario_existencias',
      'chk_existencias_no_negativa',
      '`cantidad_existente` >= 0'
    )
    void createdMovimientos
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
