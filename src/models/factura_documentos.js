import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  factura_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  documento_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  tipo: {
    type: DataTypes.ENUM('xml', 'pdf', 'otro'),
    allowNull: false
  }
}

export const FacturaDocumento = sequelize.define('factura_documentos', modelConfig, {
  tableName: 'factura_documentos',
  timestamps: false,
  freezeTableName: true
})
