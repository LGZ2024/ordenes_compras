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
  tipo: {
    type: DataTypes.ENUM('pdf', 'xml', 'imagen'),
    allowNull: false
  },
  nombre_original: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  ruta_relativa: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  mime: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  tamano_bytes: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}

export const PagoDocumento = sequelize.define('pago_documentos', modelConfig, {
  tableName: 'pago_documentos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'idx_pago_documentos_pago', fields: ['pago_id'] }]
})
