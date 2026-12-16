import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const conceptosCotizacionConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cotizacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  concepto_solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: true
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
  unidad_medida_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  impuestos: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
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

export const ConceptoCotizacion = sequelize.define(
  'conceptos_cotizacion',
  conceptosCotizacionConfig,
  {
    tableName: 'conceptos_cotizacion',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
    freezeTableName: true,
    indexes: [
      {
        name: 'uq_cotizacion_concepto_solicitud',
        unique: true,
        fields: ['cotizacion_id', 'concepto_solicitud_id']
      },
      { name: 'uq_concepto_cotizacion_id', unique: true, fields: ['id', 'cotizacion_id'] }
    ]
  }
)
