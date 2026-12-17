import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  almacen_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  producto_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  cantidad_existente: {
    type: DataTypes.DECIMAL(14, 2),
    allowNull: false,
    defaultValue: 0
  },
  costo_promedio_mxn: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  }
}

export const InventarioExistencia = sequelize.define('inventario_existencias', modelConfig, {
  tableName: 'inventario_existencias',
  timestamps: false,
  freezeTableName: true
})
