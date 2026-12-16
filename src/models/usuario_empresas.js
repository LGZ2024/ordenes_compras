import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const usuarioEmpresasConfig = {
  usuario_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  }
}

export const UsuarioEmpresa = sequelize.define('usuario_empresas', usuarioEmpresasConfig, {
  tableName: 'usuario_empresas',
  timestamps: false,
  freezeTableName: true
})
