import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const rolPermisoConfig = {
  rol_id: {
    type: DataTypes.INTEGER,
    primaryKey: true
  },
  permiso_id: {
    type: DataTypes.INTEGER,
    primaryKey: true
  }
}

export const RolPermiso = sequelize.define('rol_permisos', rolPermisoConfig, {
  timestamps: false,
  hooks: {}
})
