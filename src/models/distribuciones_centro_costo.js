import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  concepto_solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  centro_costo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  porcentaje: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}

export const DistribucionCentroCosto = sequelize.define(
  'distribuciones_centro_costo',
  modelConfig,
  {
    tableName: 'distribuciones_centro_costo',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    freezeTableName: true,
    indexes: [
      {
        name: 'uq_distribucion_concepto_centro',
        unique: true,
        fields: ['concepto_solicitud_id', 'centro_costo_id']
      }
    ]
  }
)
