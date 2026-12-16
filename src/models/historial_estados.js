import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  entidad: {
    type: DataTypes.STRING(40),
    allowNull: false
  },
  entidad_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  entidad_uuid: {
    type: DataTypes.STRING(36),
    allowNull: true
  },
  estado_anterior: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  estado_nuevo: {
    type: DataTypes.STRING(50),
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
  fecha: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  }
}

export const HistorialEstado = sequelize.define('historial_estados', modelConfig, {
  tableName: 'historial_estados',
  timestamps: false,
  freezeTableName: true
})
