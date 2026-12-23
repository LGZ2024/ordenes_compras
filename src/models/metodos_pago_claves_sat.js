import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

export const MetodoPagoClaveSat = sequelize.define(
  'MetodoPagoClaveSat',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    metodo_pago_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    clave_sat: {
      type: DataTypes.STRING(2),
      allowNull: false
    }
  },
  {
    tableName: 'metodos_pago_claves_sat',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['metodo_pago_id', 'clave_sat'],
        name: 'uq_metodo_clave_sat'
      }
    ]
  }
)
