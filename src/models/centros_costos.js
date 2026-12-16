import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const centrosCostosConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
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

export const CentroCosto = sequelize.define('centros_costos', centrosCostosConfig, {
  tableName: 'centros_costos',
  timestamps: false,
  freezeTableName: true,
  indexes: [
    { name: 'uq_centro_empresa_clave', unique: true, fields: ['empresa_id', 'clave'] },
    { name: 'uq_centro_empresa_id', unique: true, fields: ['empresa_id', 'id'] }
  ]
})
