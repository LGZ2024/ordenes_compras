import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const solicitudAprobacionesConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  nivel: {
    type: DataTypes.SMALLINT,
    allowNull: false
  },
  aprobador_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada'),
    allowNull: false,
    defaultValue: 'pendiente'
  },
  fecha_decision: {
    type: DataTypes.DATE,
    allowNull: true
  },
  comentario: {
    type: DataTypes.TEXT,
    allowNull: true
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

export const SolicitudAprobacion = sequelize.define(
  'solicitud_aprobaciones',
  solicitudAprobacionesConfig,
  {
    tableName: 'solicitud_aprobaciones',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        name: 'uq_solicitud_aprobacion_nivel',
        unique: true,
        fields: ['solicitud_id', 'nivel']
      }
    ]
  }
)
