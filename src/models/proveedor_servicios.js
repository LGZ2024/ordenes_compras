import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  proveedor_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  servicio_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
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
    defaultValue: 'MXN'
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
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  }
}

export const ProveedorServicio = sequelize.define('proveedor_servicios', modelConfig, {
  tableName: 'proveedor_servicios',
  timestamps: false,
  freezeTableName: true
})
