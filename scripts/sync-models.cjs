const { Sequelize, DataTypes } = require('sequelize')
const seq = require('../src/db/db.js')

const modelConfig = {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  empresa_id: { type: DataTypes.INTEGER, allowNull: false },
  proveedor_id: { type: DataTypes.INTEGER, allowNull: false },
  serie: { type: DataTypes.STRING(20), allowNull: false },
  folio: { type: DataTypes.STRING(20), allowNull: false },
  uuid_cfdi: { type: DataTypes.STRING(36), allowNull: true },
  estado: {
    type: DataTypes.ENUM('borrador', 'pendiente_revision', 'aprobada', 'rechazada', 'cancelada'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  fecha_emision: { type: DataTypes.DATEONLY, allowNull: false },
  fecha_vencimiento: { type: DataTypes.DATEONLY, allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
  impuestos: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
  retenciones: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
  total: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  condicion_pago_id: { type: DataTypes.INTEGER, allowNull: true },
  emision_tipo: {
    type: DataTypes.ENUM('normal', 'reimpresa', 'correccion'),
    allowNull: false,
    defaultValue: 'normal'
  },
  orden_compra_id: { type: DataTypes.INTEGER, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}

const FacturaProveedor = seq.define('facturas_proveedor', modelConfig, {
  tableName: 'facturas_proveedor',
  timestamps: false,
  freezeTableName: true
})

const modelConfig2 = {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  factura_id: { type: DataTypes.UUID, allowNull: false, collate: 'utf8mb4_bin' },
  concepto_orden_id: { type: DataTypes.INTEGER, allowNull: true },
  cantidad: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  precio_unitario: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  impuestos: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
  base: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  importe: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  traslado: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  retencion: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  impuesto_id: { type: DataTypes.UUID, allowNull: true },
  concepto_orden_impuesto_id: { type: DataTypes.UUID, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}

const ConceptoFactura = seq.define('conceptos_factura', modelConfig2, {
  tableName: 'conceptos_factura',
  timestamps: false,
  freezeTableName: true
})

const modelConfig3 = {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  concepto_factura_id: { type: DataTypes.UUID, allowNull: false },
  concepto_orden_impuesto_id: { type: DataTypes.UUID, allowNull: true },
  tipo_impuesto: { type: DataTypes.STRING(50), allowNull: false },
  tasa_o_cuota: { type: DataTypes.DECIMAL(10, 4), allowNull: false },
  importe: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
  exento: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}

const ConceptoFacturaImpuesto = seq.define('conceptos_factura_impuestos', modelConfig3, {
  tableName: 'conceptos_factura_impuestos',
  timestamps: false,
  freezeTableName: true
})

seq
  .sync({ force: true })
  .then(() => {
    console.log('All tables created successfully')
    process.exit(0)
  })
  .catch((e) => {
    console.error('Sync error:', e.message)
    process.exit(1)
  })
