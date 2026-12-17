import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  orden_compra_id: {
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

export const OrdenDocumento = sequelize.define('orden_documentos', modelConfig, {
  tableName: 'orden_documentos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'idx_orden_documentos_orden', fields: ['orden_compra_id'] }]
})
