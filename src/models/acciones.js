import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const accionesConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true
  }
}

export const Accion = sequelize.define('acciones', accionesConfig, {
  tableName: 'acciones',
  timestamps: false,
  freezeTableName: true
})
