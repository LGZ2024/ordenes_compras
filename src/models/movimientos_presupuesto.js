import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  presupuesto_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  orden_compra_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  tipo: {
    type: DataTypes.ENUM(
      'reservado',
      'liberacion_reserva',
      'reserva_a_compromiso',
      'comprometido',
      'liberacion_compromiso',
      'comprometido_a_real'
    ),
    allowNull: false
  },
  entidad: {
    type: DataTypes.STRING(40),
    allowNull: false
  },
  entidad_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  monto: {
    type: DataTypes.DECIMAL(14, 2),
    allowNull: false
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

export const MovimientoPresupuesto = sequelize.define('movimientos_presupuesto', modelConfig, {
  tableName: 'movimientos_presupuesto',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  freezeTableName: true
})
