const { DataTypes } = require('sequelize')

const withUpdatedAt = (table) =>
  'ALTER TABLE `' +
  table +
  '` MODIFY `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const ensure = async (name, definition) => {
      if (await queryInterface.tableExists(name)) {
        console.log(`⚠️  Tabla ${name} ya existe — se omite`)
        return false
      }
      await queryInterface.createTable(name, definition)
      return true
    }
    const fk = (model, key = 'id', onDelete) => ({
      references: { model, key },
      ...(onDelete ? { onDelete } : {})
    })
    const addUnique = async (table, name, fields) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await queryInterface.addConstraint(table, { fields, type: 'unique', name })
      }
    }
    const addCheck = async (table, name, clause) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${name}\` CHECK (${clause})`
        )
      }
    }
    const addIndex = async (table, name, cols) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `CREATE INDEX \`${name}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(', ')})`
        )
      }
    }

    const createdPagos = await ensure('pagos', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      empresa_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('empresas') },
      proveedor_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('proveedores') },
      folio: { type: DataTypes.STRING(40), allowNull: false },
      fecha_pago: { type: DataTypes.DATE, allowNull: false },
      monto: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      moneda: { type: DataTypes.CHAR(3), allowNull: false, ...fk('monedas', 'codigo') },
      tipo_cambio_mxn: { type: DataTypes.DECIMAL(18, 8), allowNull: false },
      metodo: {
        type: DataTypes.ENUM('transferencia', 'cheque', 'efectivo', 'tarjeta', 'otro'),
        allowNull: false
      },
      referencia_bancaria: { type: DataTypes.STRING(100), allowNull: true },
      estado: {
        type: DataTypes.ENUM('borrador', 'procesado', 'cancelado'),
        allowNull: false,
        defaultValue: 'borrador'
      },
      fecha_procesado: { type: DataTypes.DATE, allowNull: true },
      procesado_por: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') },
      fecha_cancelado: { type: DataTypes.DATE, allowNull: true },
      cancelado_por: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') },
      motivo_cancelacion: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      created_by: { type: DataTypes.INTEGER, allowNull: false, ...fk('usuarios') }
    })

    await ensure('aplicaciones_pago', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      pago_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('pagos', 'id', 'CASCADE') },
      // UUID: la PK de facturas_proveedor es UUID (no el INT del dump original)
      factura_id: { type: DataTypes.UUID, allowNull: false, ...fk('facturas_proveedor') },
      monto_aplicado: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      created_by: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') }
    })

    if (createdPagos) await sequelize.query(withUpdatedAt('pagos'))

    await addUnique('pagos', 'uq_pago_empresa_folio', ['empresa_id', 'folio'])
    await addUnique('aplicaciones_pago', 'uq_aplicacion_pago_factura', ['pago_id', 'factura_id'])
    await addIndex('aplicaciones_pago', 'idx_aplicacion_factura', ['factura_id'])
    await addCheck('pagos', 'chk_pago_monto', '`monto` > 0')
    await addCheck('pagos', 'chk_pago_tc', '`tipo_cambio_mxn` > 0')
    await addCheck('pagos', 'chk_pago_tc_mxn', "`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1")
    await addCheck('aplicaciones_pago', 'chk_aplicacion_monto', '`monto_aplicado` > 0')
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
