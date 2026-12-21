import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  almacen_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  producto_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: DataTypes.ENUM(
      'entrada',
      'salida',
      'ajuste_positivo',
      'ajuste_negativo',
      'devolucion_proveedor',
      'merma'
    ),
    allowNull: false
  },
  cantidad: {
    type: DataTypes.DECIMAL(14, 2),
    allowNull: false
  },
  costo_unitario_mxn: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  concepto_recepcion_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  solicitud_inventario_detalle_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  etapa_solicitud: {
    type: DataTypes.ENUM('surtido', 'recepcion_traspaso'),
    allowNull: true
  },
  centro_costo_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  comentario: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  }
}

export const MovimientoInventario = sequelize.define('movimientos_inventario', modelConfig, {
  tableName: 'movimientos_inventario',
  timestamps: false,
  freezeTableName: true,
  indexes: [
    { name: 'uq_movimiento_inventario_recepcion', unique: true, fields: ['concepto_recepcion_id'] },
    {
      name: 'uq_movimiento_inventario_solicitud_etapa',
      unique: true,
      fields: ['solicitud_inventario_detalle_id', 'etapa_solicitud']
    }
  ]
})
