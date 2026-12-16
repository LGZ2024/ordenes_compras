import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const round4 = (value) => Math.round(Number(value) * 10000) / 10000

const modelConfig = {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  factura_id: {
    type: DataTypes.UUID,
    allowNull: false,
    collate: 'utf8mb4_bin'
  },
  concepto_orden_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  concepto_orden_impuesto_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  impuestos: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  base: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  importe: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  traslado: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retencion: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  impuesto_id: {
    type: DataTypes.UUID,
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

export const ConceptoFactura = sequelize.define('conceptos_factura', modelConfig, {
  tableName: 'conceptos_factura',
  timestamps: false,
  freezeTableName: true,
  hooks: {
    beforeValidate: async (instance) => {
      if (instance.get('cantidad') !== undefined && instance.get('precio_unitario') !== undefined) {
        instance.set(
          'base',
          round4(Number(instance.get('cantidad')) * Number(instance.get('precio_unitario')))
        )
      }
    }
  }
})

ConceptoFactura.prototype.getTotalLinea = function () {
  const base = Number(this.get('base') || 0)
  const impuestos = this.get('impuestos')
  const traslado = this.get('traslado')
  const retencion = Number(this.get('retencion') || 0)
  return round4(base + Number(impuestos ?? traslado ?? 0) - retencion)
}

ConceptoFactura.prototype.destroy = function () {
  throw new Error('Delete forbidden on conceptos_factura; replace draft lines')
}
