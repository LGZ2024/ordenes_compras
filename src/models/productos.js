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
    allowNull: false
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
  controla_inventario: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  clasificacion: {
    type: DataTypes.ENUM('P', 'NP'),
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

export const Producto = sequelize.define('productos', modelConfig, {
  tableName: 'productos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'uq_producto_empresa_sku', unique: true, fields: ['empresa_id', 'sku'] }]
})
