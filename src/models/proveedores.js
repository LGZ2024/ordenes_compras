import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const proveedoresConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  razon_social: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  nombre_comercial: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  rfc: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  contacto: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  telefono: {
    type: DataTypes.STRING(30),
    allowNull: true
  },
  correo: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  direccion: {
    type: DataTypes.STRING(250),
    allowNull: true
  },
  ciudad: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  condicion_pago_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  cuenta_bancaria: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  regimen_fiscal: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  anexo_nombre: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  anexo_ruta: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  anexo_mime: {
    type: DataTypes.STRING(100),
    allowNull: true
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
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}

export const Proveedor = sequelize.define('proveedores', proveedoresConfig, {
  tableName: 'proveedores',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{ name: 'uq_proveedores_rfc', unique: true, fields: ['rfc'] }]
})
