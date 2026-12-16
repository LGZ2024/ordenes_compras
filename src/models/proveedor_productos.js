import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  proveedor_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  producto_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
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
    defaultValue: 'MXN'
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
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  }
}

export const ProveedorProducto = sequelize.define('proveedor_productos', modelConfig, {
  tableName: 'proveedor_productos',
  timestamps: false,
  freezeTableName: true
})
