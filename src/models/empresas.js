import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const empresaConfig = {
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
  regimen_fiscal_id: {
    type: DataTypes.INTEGER,
    allowNull: true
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

export const Empresa = sequelize.define('empresas', empresaConfig, {
  tableName: 'empresas',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'uq_empresas_rfc', unique: true, fields: ['rfc'] }]
})
