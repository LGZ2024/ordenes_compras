import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  concepto_orden_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  concepto_cotizacion_impuesto_id: {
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

export const ConceptoOrdenImpuesto = sequelize.define('conceptos_orden_impuestos', modelConfig, {
  tableName: 'conceptos_orden_impuestos',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  freezeTableName: true,
  indexes: [
    {
      name: 'uq_impuesto_orden_concepto',
      unique: true,
      fields: ['concepto_orden_id', 'concepto_cotizacion_impuesto_id']
    }
  ]
})
