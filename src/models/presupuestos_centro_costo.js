import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  centro_costo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  anio: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  mes: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0
  },
  grupo: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: ''
  },
  monto_asignado: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  monto_reservado: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  monto_comprometido: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  monto_real: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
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

export const PresupuestoCentroCosto = sequelize.define('presupuestos_centro_costo', modelConfig, {
  tableName: 'presupuestos_centro_costo',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  freezeTableName: true,
  indexes: [
    {
      name: 'uq_presupuesto_centro_periodo_grupo',
      unique: true,
      fields: ['empresa_id', 'centro_costo_id', 'anio', 'mes', 'grupo']
    }
  ]
})
