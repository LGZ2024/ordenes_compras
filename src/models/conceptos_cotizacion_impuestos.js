import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const conceptosCotizacionImpuestosConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  concepto_cotizacion_id: {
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

export const ConceptoCotizacionImpuesto = sequelize.define(
  'conceptos_cotizacion_impuestos',
  conceptosCotizacionImpuestosConfig,
  {
    tableName: 'conceptos_cotizacion_impuestos',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        name: 'uq_impuesto_cotizacion_concepto',
        unique: true,
        fields: ['concepto_cotizacion_id', 'codigo_impuesto', 'tipo_impuesto', 'tipo_factor']
      }
    ]
  }
)
