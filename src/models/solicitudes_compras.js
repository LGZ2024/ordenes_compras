import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const solicitudesComprasConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  folio: {
    type: DataTypes.STRING(30),
    allowNull: false
  },
  fecha_solicitud: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  solicitante_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  centro_costo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  temporada_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  requiere_cotizacion: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  proveedor_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  metodo_pago: {
    type: DataTypes.ENUM('transferencia', 'deposito', 'contado'),
    allowNull: true
  },
  condicion_pago_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  moneda: {
    type: DataTypes.CHAR(3),
    allowNull: true
  },
  decimales_moneda: {
    type: DataTypes.TINYINT,
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: DataTypes.DECIMAL(12, 4),
    allowNull: true
  },
  tipo: {
    type: DataTypes.ENUM('material', 'servicio'),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fecha_requerida: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM(
      'pendiente_revision',
      'aprobada',
      'rechazada',
      'en_cotizacion',
      'proveedor_seleccionado',
      'orden_generada',
      'enviada_proveedor',
      'completada'
    ),
    allowNull: false,
    defaultValue: 'pendiente_revision'
  },
  autorizado_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_autorizacion: {
    type: DataTypes.DATE,
    allowNull: true
  },
  motivo_rechazo: {
    type: DataTypes.TEXT,
    allowNull: true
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

export const SolicitudCompra = sequelize.define('solicitudes_compra', solicitudesComprasConfig, {
  tableName: 'solicitudes_compra',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [
    { name: 'uq_solicitudes_folio', unique: true, fields: ['folio'] },
    { name: 'idx_solicitudes_empresa_estado', fields: ['empresa_id', 'estado'] }
  ]
})
