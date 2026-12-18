import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const conceptosSolicitudConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  tipo_concepto: {
    type: DataTypes.ENUM('producto', 'servicio'),
    allowNull: true
  },
  producto_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  servicio_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  unidad_medida_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  precio_estimado: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  moneda_estimacion: {
    type: DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  tipo_cambio_mxn_estimado: {
    type: DataTypes.DECIMAL(18, 8),
    allowNull: false,
    defaultValue: 1
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}

export const ConceptoSolicitud = sequelize.define('conceptos_solicitud', conceptosSolicitudConfig, {
  tableName: 'conceptos_solicitud',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true
})
