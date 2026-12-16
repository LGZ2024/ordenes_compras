import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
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
    allowNull: true
  },
  precio_referencia: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  moneda: {
    type: DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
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

export const Servicio = sequelize.define('servicios', modelConfig, {
  tableName: 'servicios',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'uq_servicio_empresa_codigo', unique: true, fields: ['empresa_id', 'codigo'] }]
})
