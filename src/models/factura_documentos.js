import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  factura_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  tipo: {
    type: DataTypes.ENUM('pdf', 'xml'),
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

export const FacturaDocumento = sequelize.define('factura_documentos', modelConfig, {
  tableName: 'factura_documentos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'idx_factura_documentos_factura', fields: ['factura_id'] }]
})
