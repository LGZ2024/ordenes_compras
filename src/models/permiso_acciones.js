import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const permisoAccionConfig = {
  permiso_id: {
    type: DataTypes.INTEGER,
    primaryKey: true
  },
  modulo_id: {
    type: DataTypes.INTEGER,
    primaryKey: true
  },
  accion_id: {
    type: DataTypes.INTEGER,
    primaryKey: true
  }
}

export const PermisoAccion = sequelize.define('permiso_acciones', permisoAccionConfig, {
  timestamps: false,
  hooks: {}
})
