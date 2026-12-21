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
  proveedor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  folio: {
    type: DataTypes.STRING(40),
    allowNull: false
  },
  fecha_pago: {
    type: DataTypes.DATE,
    allowNull: false
  },
  monto: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  moneda: {
    type: DataTypes.CHAR(3),
    allowNull: false
  },
  decimales_moneda: {
    type: DataTypes.TINYINT,
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: DataTypes.DECIMAL(18, 8),
    allowNull: false
  },
  metodo: {
    type: DataTypes.ENUM('transferencia', 'cheque', 'efectivo', 'tarjeta', 'otro'),
    allowNull: false
  },
  referencia_bancaria: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('borrador', 'procesado', 'cancelado'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  fecha_procesado: {
    type: DataTypes.DATE,
    allowNull: true
  },
  procesado_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_cancelado: {
    type: DataTypes.DATE,
    allowNull: true
  },
  cancelado_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  motivo_cancelacion: {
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
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}

export const Pago = sequelize.define('pagos', modelConfig, {
  tableName: 'pagos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{ name: 'uq_pago_empresa_folio', unique: true, fields: ['empresa_id', 'folio'] }]
})
