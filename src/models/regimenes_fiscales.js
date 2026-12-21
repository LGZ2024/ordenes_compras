import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const regimenesFiscalesConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.CHAR(3),
    allowNull: false
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  tipo_persona: {
    type: DataTypes.ENUM('fisica', 'moral', 'extranjero'),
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

export const RegimenFiscal = sequelize.define('regimenes_fiscales', regimenesFiscalesConfig, {
  tableName: 'regimenes_fiscales',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'uq_regimenes_codigo_tipo', unique: true, fields: ['codigo', 'tipo_persona'] }]
})
