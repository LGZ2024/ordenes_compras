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

    await ensure('proveedor_productos', {
      proveedor_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'proveedores', key: 'id' }
      },
      producto_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'productos', key: 'id' }
      },
      codigo_producto_proveedor: {
        type: DataTypes.STRING(80),
        allowNull: true
      },
      precio_unitario: {
        type: DataTypes.DECIMAL(14, 4),
        allowNull: true
      },
      moneda: {
        type: DataTypes.CHAR(3),
        allowNull: false,
        defaultValue: 'MXN',
        references: { model: 'monedas', key: 'codigo' }
      },
      dias_entrega: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      cantidad_minima: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
      },
      activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    })

    await ensure('proveedor_servicios', {
      proveedor_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'proveedores', key: 'id' }
      },
      servicio_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'servicios', key: 'id' }
      },
      codigo_servicio_proveedor: {
        type: DataTypes.STRING(80),
        allowNull: true
      },
      precio_unitario: {
        type: DataTypes.DECIMAL(14, 4),
        allowNull: true
      },
      moneda: {
        type: DataTypes.CHAR(3),
        allowNull: false,
        defaultValue: 'MXN',
        references: { model: 'monedas', key: 'codigo' }
      },
      dias_entrega: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    })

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
    await addCheck(
      'proveedor_productos',
      'chk_pp_precio',
      '`precio_unitario` IS NULL OR `precio_unitario` >= 0'
    )
    await addCheck(
      'proveedor_productos',
      'chk_pp_dias',
      '`dias_entrega` IS NULL OR `dias_entrega` >= 0'
    )
    await addCheck(
      'proveedor_productos',
      'chk_pp_cantidad',
      '`cantidad_minima` IS NULL OR `cantidad_minima` >= 0'
    )
    await addCheck(
      'proveedor_servicios',
      'chk_ps_precio',
      '`precio_unitario` IS NULL OR `precio_unitario` >= 0'
    )
    await addCheck(
      'proveedor_servicios',
      'chk_ps_dias',
      '`dias_entrega` IS NULL OR `dias_entrega` >= 0'
    )

    for (const table of ['proveedor_productos', 'proveedor_servicios']) {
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
    await dropIfExists('proveedor_servicios')
    await dropIfExists('proveedor_productos')
  }
}
