import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  orden_compra_id: {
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

export const OrdenDocumento = sequelize.define('orden_documentos', modelConfig, {
  tableName: 'orden_documentos',
  timestamps: false,
  freezeTableName: true
})
