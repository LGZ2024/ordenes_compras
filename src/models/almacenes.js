import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const almacenesConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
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
  es_default: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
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

export const Almacen = sequelize.define('almacenes', almacenesConfig, {
  tableName: 'almacenes',
  timestamps: false,
  freezeTableName: true,
  indexes: [
    { name: 'uq_almacen_empresa_codigo', unique: true, fields: ['empresa_id', 'codigo'] },
    { name: 'uq_almacen_empresa_id', unique: true, fields: ['empresa_id', 'id'] }
  ]
})
