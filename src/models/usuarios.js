import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'
import bcrypt from 'bcryptjs'

const usuarioConfig = {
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
    allowNull: false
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
  token_version: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  }
}

export const Usuario = sequelize.define('usuarios', usuarioConfig, {
  tableName: 'usuarios',
  timestamps: false,
  freezeTableName: true,
  hooks: {
    beforeCreate: async (usuario) => {
      const salt = await bcrypt.genSalt(10)
      usuario.password = await bcrypt.hash(usuario.password, salt)
    },
    beforeUpdate: async (usuario) => {
      if (usuario.changed('password')) {
        const salt = await bcrypt.genSalt(10)
        usuario.password = await bcrypt.hash(usuario.password, salt)
      }
    }
  }
})
