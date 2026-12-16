import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  pago_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  documento_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  }
}

export const PagoDocumento = sequelize.define('pago_documentos', modelConfig, {
  tableName: 'pago_documentos',
  timestamps: false,
  freezeTableName: true
})
