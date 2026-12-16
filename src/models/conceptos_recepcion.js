import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  recepcion_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  orden_compra_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  concepto_orden_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  cantidad_recibida: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  cantidad_rechazada: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}

export const ConceptoRecepcion = sequelize.define('conceptos_recepcion', modelConfig, {
  tableName: 'conceptos_recepcion',
  timestamps: false,
  freezeTableName: true,
  indexes: [
    {
      name: 'uq_recepcion_concepto_orden',
      unique: true,
      fields: ['recepcion_id', 'concepto_orden_id']
    }
  ]
})
