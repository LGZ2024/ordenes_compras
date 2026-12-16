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
  cotizacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  concepto_cotizacion_id: {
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

export const ConceptoOrdenCompra = sequelize.define('conceptos_orden_compra', modelConfig, {
  tableName: 'conceptos_orden_compra',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [
    {
      name: 'uq_orden_concepto_cotizacion',
      unique: true,
      fields: ['orden_compra_id', 'concepto_cotizacion_id']
    },
    { name: 'uq_concepto_orden_id', unique: true, fields: ['id', 'orden_compra_id'] }
  ]
})
