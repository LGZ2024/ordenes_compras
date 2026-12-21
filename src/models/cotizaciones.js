import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const cotizacionesConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  numero_version: {
    type: DataTypes.SMALLINT,
    allowNull: false,
    defaultValue: 1
  },
  cotizacion_anterior_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  numero_cotizacion: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  fecha_cotizacion: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  fecha_vigencia: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  dias_entrega: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  condicion_pago_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  moneda: {
    type: DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  decimales_moneda: {
    type: DataTypes.TINYINT,
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: DataTypes.DECIMAL(18, 8),
    allowNull: false
  },
  subtotal: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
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
    allowNull: false,
    defaultValue: 0
  },
  estado: {
    type: DataTypes.ENUM('borrador', 'recibida', 'seleccionada', 'rechazada'),
    allowNull: false,
    defaultValue: 'borrador'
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
  cotizacion_seleccionada_solicitud: {
    type: DataTypes.INTEGER,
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

export const Cotizacion = sequelize.define('cotizaciones', cotizacionesConfig, {
  tableName: 'cotizaciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [
    { name: 'idx_cotizaciones_solicitud', fields: ['solicitud_id'] },
    {
      name: 'uq_cotizacion_seleccionada_solicitud',
      unique: true,
      fields: ['cotizacion_seleccionada_solicitud']
    },
    {
      name: 'uq_cotizacion_solicitud_proveedor',
      unique: true,
      fields: ['id', 'solicitud_id', 'proveedor_id']
    },
    {
      name: 'uq_cotizacion_solicitud_proveedor_version',
      unique: true,
      fields: ['solicitud_id', 'proveedor_id', 'numero_version']
    },
    { name: 'uq_cotizacion_version_hija', unique: true, fields: ['cotizacion_anterior_id'] },
    {
      name: 'idx_cotizacion_version_anterior',
      fields: ['cotizacion_anterior_id', 'solicitud_id', 'proveedor_id']
    }
  ]
})
