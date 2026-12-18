import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const conceptosSolicitudImpuestosConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  concepto_solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  codigo_impuesto: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  tipo_impuesto: {
    type: DataTypes.ENUM('traslado', 'retencion'),
    allowNull: false
  },
  tipo_factor: {
    type: DataTypes.ENUM('tasa', 'cuota', 'exento'),
    allowNull: false
  },
  tasa_cuota: {
    type: DataTypes.DECIMAL(18, 8),
    allowNull: true
  },
  base: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  importe: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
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
  }
}

export const ConceptoSolicitudImpuesto = sequelize.define(
  'conceptos_solicitud_impuestos',
  conceptosSolicitudImpuestosConfig,
  {
    tableName: 'conceptos_solicitud_impuestos',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        name: 'uq_impuesto_solicitud_concepto',
        unique: true,
        fields: ['concepto_solicitud_id', 'codigo_impuesto', 'tipo_impuesto', 'tipo_factor']
      }
    ]
  }
)
