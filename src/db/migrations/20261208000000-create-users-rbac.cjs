const { DataTypes } = require('sequelize')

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

    const empresasNueva = await ensure('empresas', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      razon_social: {
        type: DataTypes.STRING(200),
        allowNull: true
      },
      rfc: {
        type: DataTypes.STRING(20),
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
    if (empresasNueva) {
      await queryInterface.addIndex('empresas', ['rfc'], {
        name: 'uq_empresas_rfc',
        unique: true
      })
    } else {
      const indexes = await queryInterface.showIndex('empresas')
      if (!indexes.some((index) => index.name === 'uq_empresas_rfc')) {
        await queryInterface.addIndex('empresas', ['rfc'], {
          name: 'uq_empresas_rfc',
          unique: true
        })
      }
    }

    await ensure('roles', {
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
      descripcion: {
        type: DataTypes.TEXT,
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

    await ensure('usuarios', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      nombre_completo: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      correo: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true
      },
      departamento: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      rol_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'roles', key: 'id' }
      },
      usuario: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
      },
      password: {
        type: DataTypes.STRING(255),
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

    await ensure('usuario_empresas', {
      usuario_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' },
        onDelete: 'CASCADE'
      },
      empresa_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'empresas', key: 'id' },
        onDelete: 'CASCADE'
      }
    })

    await ensure('modulos', {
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
      descripcion: {
        type: DataTypes.TEXT,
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

    await ensure('permisos', {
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
      descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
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

    await ensure('acciones', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      nombre: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true
      }
    })

    await ensure('rol_permisos', {
      rol_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'roles', key: 'id' },
        onDelete: 'CASCADE'
      },
      permiso_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'permisos', key: 'id' },
        onDelete: 'CASCADE'
      }
    })

    await ensure('permiso_acciones', {
      permiso_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'permisos', key: 'id' },
        onDelete: 'CASCADE'
      },
      modulo_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'modulos', key: 'id' },
        onDelete: 'CASCADE'
      },
      accion_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'acciones', key: 'id' },
        onDelete: 'CASCADE'
      }
    })
  },

  async down(queryInterface) {
    const dropIfExists = async (name) => {
      if (await queryInterface.tableExists(name)) {
        await queryInterface.dropTable(name)
      }
    }

    await dropIfExists('permiso_acciones')
    await dropIfExists('rol_permisos')
    await dropIfExists('acciones')
    await dropIfExists('permisos')
    await dropIfExists('modulos')
    await dropIfExists('usuario_empresas')
    await dropIfExists('usuarios')
    await dropIfExists('roles')
    await dropIfExists('empresas')
  }
}
