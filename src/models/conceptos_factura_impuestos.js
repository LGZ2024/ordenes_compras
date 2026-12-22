import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const modelConfig = {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  concepto_factura_id: {
    type: DataTypes.UUID,
    allowNull: false,
    collate: 'utf8mb4_bin'
  },
  concepto_orden_impuesto_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  tipo_impuesto: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  naturaleza: {
    type: DataTypes.ENUM('traslado', 'retencion'),
    allowNull: false,
    defaultValue: 'traslado'
  },
  tipo_factor: {
    type: DataTypes.ENUM('tasa', 'cuota', 'exento'),
    allowNull: false,
    defaultValue: 'tasa'
  },
  tasa_o_cuota: {
    type: DataTypes.DECIMAL(10, 4),
    allowNull: false
  },
  importe: {
    type: DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  exento: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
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

export const ConceptoFacturaImpuesto = sequelize.define(
  'conceptos_factura_impuestos',
  modelConfig,
  {
    tableName: 'conceptos_factura_impuestos',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        name: 'uq_concepto_factura_tipo_impuesto',
        unique: true,
        fields: ['concepto_factura_id', 'tipo_impuesto', 'naturaleza']
      }
    ],
    hooks: {
      beforeValidate: async (instance) => {
        const exento = instance.get('exento') === true
        const tasaOCuota = Number(instance.get('tasa_o_cuota'))
        if (exento && tasaOCuota !== 0) {
          throw new Error('Cuando exento es true, tasa_o_cuota debe ser 0')
        }
        if (!exento && !(tasaOCuota > 0)) {
          throw new Error('tasa_o_cuota debe ser mayor a 0 cuando exento es false')
        }
      }
    }
  }
)

ConceptoFacturaImpuesto.prototype.destroy = function () {
  throw new Error('Delete forbidden on conceptos_factura_impuestos; replace draft lines')
}
