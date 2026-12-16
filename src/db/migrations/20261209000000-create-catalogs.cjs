const { DataTypes } = require('sequelize')

const withUpdatedAt = (table) =>
  'ALTER TABLE `' +
  table +
  '` MODIFY `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'

module.exports = {
  async up(queryInterface) {
    const ensure = async (name, definition) => {
      if (await queryInterface.tableExists(name)) {
        console.log(`⚠️  Tabla ${name} ya existe — se omite`)
        return false
      }
      await queryInterface.createTable(name, definition)
      return true
    }

    await ensure('condiciones_pago', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      dias_credito: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      activo: {
        type: DataTypes.BOOLEAN,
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

    await ensure('monedas', {
      codigo: {
        type: DataTypes.CHAR(3),
        primaryKey: true
      },
      nombre: {
        type: DataTypes.STRING(80),
        allowNull: false
      },
      simbolo: {
        type: DataTypes.STRING(8),
        allowNull: true
      },
      decimales: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 2
      },
      activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      }
    })

    await ensure('unidades_medida', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      codigo: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
      },
      nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      activo: {
        type: DataTypes.BOOLEAN,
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

    await ensure('proveedores', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      razon_social: {
        type: DataTypes.STRING(200),
        allowNull: false
      },
      nombre_comercial: {
        type: DataTypes.STRING(200),
        allowNull: true
      },
      rfc: {
        type: DataTypes.STRING(20),
        allowNull: true
      },
      contacto: {
        type: DataTypes.STRING(150),
        allowNull: true
      },
      telefono: {
        type: DataTypes.STRING(30),
        allowNull: true
      },
      correo: {
        type: DataTypes.STRING(150),
        allowNull: true
      },
      direccion: {
        type: DataTypes.STRING(250),
        allowNull: true
      },
      ciudad: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      estado: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      condicion_pago_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'condiciones_pago', key: 'id' }
      },
      cuenta_bancaria: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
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

    await ensure('productos', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      empresa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'empresas', key: 'id' }
      },
      sku: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      unidad_medida_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'unidades_medida', key: 'id' }
      },
      precio_referencia: {
        type: DataTypes.DECIMAL(14, 4),
        allowNull: true
      },
      moneda: {
        type: DataTypes.CHAR(3),
        allowNull: false,
        defaultValue: 'MXN',
        references: { model: 'monedas', key: 'codigo' }
      },
      controla_inventario: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      clasificacion: {
        type: DataTypes.ENUM('P', 'NP'),
        allowNull: false,
        comment: 'P=permitido; NP=no permitido'
      },
      activo: {
        type: DataTypes.BOOLEAN,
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

    await ensure('servicios', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      empresa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'empresas', key: 'id' }
      },
      codigo: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      unidad_medida_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'unidades_medida', key: 'id' }
      },
      precio_referencia: {
        type: DataTypes.DECIMAL(14, 4),
        allowNull: true
      },
      moneda: {
        type: DataTypes.CHAR(3),
        allowNull: false,
        defaultValue: 'MXN',
        references: { model: 'monedas', key: 'codigo' }
      },
      activo: {
        type: DataTypes.BOOLEAN,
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

    await ensure('almacenes', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      empresa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'empresas', key: 'id' }
      },
      codigo: {
        type: DataTypes.STRING(30),
        allowNull: false
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false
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

    await ensure('centros_costos', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      empresa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'empresas', key: 'id' }
      },
      clave: {
        type: DataTypes.STRING(30),
        allowNull: false
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      activo: {
        type: DataTypes.BOOLEAN,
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

    // Unique keys with schema names (column-level unique covers unidades/condiciones)
    const sequelize = queryInterface.sequelize
    const addUnique = async (table, fields, name) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SHOW INDEX FROM \`${table}\` WHERE Key_name = '${name}'`
      )
      if (rows.length === 0) {
        await queryInterface.addIndex(table, fields, { name, unique: true })
      }
    }
    await addUnique('proveedores', ['rfc'], 'uq_proveedores_rfc')
    await addUnique('productos', ['empresa_id', 'sku'], 'uq_producto_empresa_sku')
    await addUnique('servicios', ['empresa_id', 'codigo'], 'uq_servicio_empresa_codigo')
    await addUnique('almacenes', ['empresa_id', 'codigo'], 'uq_almacen_empresa_codigo')
    await addUnique('almacenes', ['empresa_id', 'id'], 'uq_almacen_empresa_id')
    await addUnique('centros_costos', ['empresa_id', 'clave'], 'uq_centro_empresa_clave')
    await addUnique('centros_costos', ['empresa_id', 'id'], 'uq_centro_empresa_id')

    // CHECKs
    const addCheck = async (table, sql) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${sql.constraint}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(sql.statement)
      }
    }
    await addCheck('monedas', {
      constraint: 'chk_monedas_decimales',
      statement:
        'ALTER TABLE `monedas` ADD CONSTRAINT `chk_monedas_decimales` CHECK (`decimales` BETWEEN 0 AND 4)'
    })
    await addCheck('condiciones_pago', {
      constraint: 'chk_condiciones_dias',
      statement:
        'ALTER TABLE `condiciones_pago` ADD CONSTRAINT `chk_condiciones_dias` CHECK (`dias_credito` IS NULL OR `dias_credito` >= 0)'
    })
    await addCheck('productos', {
      constraint: 'chk_productos_precio',
      statement:
        'ALTER TABLE `productos` ADD CONSTRAINT `chk_productos_precio` CHECK (`precio_referencia` IS NULL OR `precio_referencia` >= 0)'
    })
    await addCheck('servicios', {
      constraint: 'chk_servicios_precio',
      statement:
        'ALTER TABLE `servicios` ADD CONSTRAINT `chk_servicios_precio` CHECK (`precio_referencia` IS NULL OR `precio_referencia` >= 0)'
    })

    // ON UPDATE for timestamped tables
    for (const table of [
      'condiciones_pago',
      'unidades_medida',
      'proveedores',
      'productos',
      'servicios',
      'almacenes',
      'centros_costos'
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
    await dropIfExists('centros_costos')
    await dropIfExists('almacenes')
    await dropIfExists('servicios')
    await dropIfExists('productos')
    await dropIfExists('proveedores')
    await dropIfExists('unidades_medida')
    await dropIfExists('monedas')
    await dropIfExists('condiciones_pago')
  }
}
