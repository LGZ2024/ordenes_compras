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
  almacen_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  folio: {
    type: DataTypes.STRING(30),
    allowNull: false
  },
  fecha_recepcion: {
    type: DataTypes.DATE,
    allowNull: false
  },
  recibido_por: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('parcial', 'completa', 'rechazada'),
    allowNull: false,
    defaultValue: 'parcial'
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
  }
}

export const Recepcion = sequelize.define('recepciones', modelConfig, {
  tableName: 'recepciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [
    { name: 'uq_recepciones_folio', unique: true, fields: ['folio'] },
    { name: 'uq_recepcion_orden_id', unique: true, fields: ['id', 'orden_compra_id'] }
  ]
})
