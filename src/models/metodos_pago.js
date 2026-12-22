import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const metodosPagoConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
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

export const MetodoPago = sequelize.define('metodos_pago', metodosPagoConfig, {
  tableName: 'metodos_pago',
  timestamps: false,
  freezeTableName: true
})
