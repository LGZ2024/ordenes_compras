import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  cotizacion_id: {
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

export const CotizacionDocumento = sequelize.define('cotizacion_documentos', modelConfig, {
  tableName: 'cotizacion_documentos',
  timestamps: false,
  freezeTableName: true
})
