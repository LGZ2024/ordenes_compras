import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  folio: {
    type: DataTypes.STRING(30),
    allowNull: false
  },
  solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  cotizacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fecha_orden: {
    type: DataTypes.DATEONLY,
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
  condicion_pago_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  metodo_pago_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_entrega: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  facturacion_cerrada_en: {
    type: DataTypes.DATE,
    allowNull: true
  },
  correo_enviado_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  correo_reclamo_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  facturacion_cerrada_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM(
      'borrador',
      'pendiente_aprobacion',
      'generada',
      'enviada',
      'completada',
      'rechazada',
      'cancelada'
    ),
    allowNull: false,
    defaultValue: 'borrador'
  },
  elaborado_por: {
    type: DataTypes.INTEGER,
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
  cotizacion_orden_activa: {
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

export const OrdenCompra = sequelize.define('ordenes_compra', modelConfig, {
  tableName: 'ordenes_compra',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [
    { name: 'uq_ordenes_folio', unique: true, fields: ['folio'] },
    { name: 'uq_orden_cotizacion_activa', unique: true, fields: ['cotizacion_orden_activa'] },
    { name: 'uq_orden_cotizacion', unique: true, fields: ['id', 'cotizacion_id'] },
    { name: 'idx_ordenes_estado', fields: ['estado'] }
  ]
})
