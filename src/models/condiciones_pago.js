import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const condicionesPagoConfig = {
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
  dias_credito: {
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

export const CondicionPago = sequelize.define('condiciones_pago', condicionesPagoConfig, {
  tableName: 'condiciones_pago',
  timestamps: false,
  freezeTableName: true
})
