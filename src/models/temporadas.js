import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const temporadasConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  temporada: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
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
  }
}

export const Temporada = sequelize.define('temporadas', temporadasConfig, {
  tableName: 'temporadas',
  timestamps: false,
  freezeTableName: true
})
