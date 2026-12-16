import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  pago_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  factura_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  monto_aplicado: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}

export const AplicacionPago = sequelize.define('aplicaciones_pago', modelConfig, {
  tableName: 'aplicaciones_pago',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'uq_aplicacion_pago_factura', unique: true, fields: ['pago_id', 'factura_id'] }]
})
