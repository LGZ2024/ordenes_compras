import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const monedasConfig = {
  codigo: {
    type: DataTypes.CHAR(3),
    primaryKey: true,
    allowNull: false
  },
  nombre: {
    type: DataTypes.STRING(80),
    allowNull: false
  },
  simbolo: {
    type: DataTypes.STRING(8),
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: DataTypes.DECIMAL(12, 4),
    allowNull: true
  },
  decimales: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 2
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}

export const Moneda = sequelize.define('monedas', monedasConfig, {
  tableName: 'monedas',
  timestamps: false,
  freezeTableName: true
})
