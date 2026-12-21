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
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: DataTypes.ENUM('consumo_interno', 'traspaso', 'ajuste', 'merma'),
    allowNull: false
  },
  almacen_origen_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  almacen_destino_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  centro_costo_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  solicitante_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fecha_solicitud: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  estado: {
    type: DataTypes.ENUM(
      'pendiente_aprobacion',
      'aprobada',
      'rechazada',
      'en_transito',
      'completada',
      'completada_parcial',
      'cancelada'
    ),
    allowNull: false,
    defaultValue: 'pendiente_aprobacion'
  },
  decidido_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_decision: {
    type: DataTypes.DATE,
    allowNull: true
  },
  motivo_rechazo: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  despachado_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_despacho: {
    type: DataTypes.DATE,
    allowNull: true
  },
  recibido_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_recepcion: {
    type: DataTypes.DATE,
    allowNull: true
  },
  motivo_cancelacion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  comentario: {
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
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}

export const SolicitudInventario = sequelize.define('solicitudes_inventario', modelConfig, {
  tableName: 'solicitudes_inventario',
  timestamps: false,
  freezeTableName: true,
  indexes: [
    { name: 'uq_solicitud_inventario_folio', unique: true, fields: ['empresa_id', 'folio'] }
  ]
})
