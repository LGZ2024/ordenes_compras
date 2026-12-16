import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  solicitud_id: {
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

export const SolicitudDocumento = sequelize.define('solicitud_documentos', modelConfig, {
  tableName: 'solicitud_documentos',
  timestamps: false,
  freezeTableName: true
})
