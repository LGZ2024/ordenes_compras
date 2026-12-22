import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  regimen_fiscal_emisor_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  regimen_fiscal_receptor_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  orden_compra_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  condicion_pago_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  serie: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  folio: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  uuid_cfdi: {
    type: DataTypes.STRING(36),
    allowNull: true
  },
  fecha_emision: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  fecha_vencimiento: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  moneda: {
    type: DataTypes.STRING(3),
    allowNull: true
  },
  decimales_moneda: {
    type: DataTypes.TINYINT,
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: DataTypes.DECIMAL(18, 8),
    allowNull: true
  },
  subtotal: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  impuestos: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('borrador', 'pendiente_revision', 'aprobada', 'rechazada', 'cancelada'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  emision_tipo: {
    type: DataTypes.ENUM('normal', 'reimpresa', 'correccion'),
    allowNull: false,
    defaultValue: 'normal'
  },
  motivo_rechazo: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  motivo_cancelacion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  revisado_por: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fecha_revision: {
    type: DataTypes.DATE,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}

export const FacturaProveedor = sequelize.define('facturas_proveedor', modelConfig, {
  tableName: 'facturas_proveedor',
  timestamps: false,
  freezeTableName: true,
  indexes: [
    {
      name: 'uq_factura_proveedor_folio',
      unique: true,
      fields: ['empresa_id', 'proveedor_id', 'serie', 'folio']
    },
    { name: 'uq_factura_uuid_cfdi', unique: true, fields: ['uuid_cfdi'] },
    { name: 'idx_facturas_orden', fields: ['orden_compra_id'] }
  ],
  hooks: {
    beforeValidate: async (instance) => {
      if (instance.get('total') === undefined || instance.get('total') === null) {
        const subtotal = Number(instance.get('subtotal') || 0)
        const impuestos = Number(instance.get('impuestos') || 0)
        const retenciones = Number(instance.get('retenciones') || 0)
        instance.set('total', Math.round((subtotal + impuestos - retenciones) * 10000) / 10000)
      }
    }
  }
})

FacturaProveedor.prototype.destroy = function () {
  throw new Error('Soft delete forbidden on facturas_proveedor')
}

FacturaProveedor.prototype.toJSON = function () {
  const values = { ...this.get({ plain: true }) }
  delete values.created_at
  delete values.updated_at
  return values
}
