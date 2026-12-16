module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [rows] = await sequelize.query(
      `SELECT REFERENCED_TABLE_NAME AS ref
       FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'conceptos_factura'
         AND CONSTRAINT_NAME = 'fk_conceptos_factura_concepto_orden'
         AND REFERENCED_TABLE_NAME IS NOT NULL`
    )
    if (rows.length && rows[0].ref === 'conceptos_orden_compra') {
      return
    }
    if (rows.length) {
      await sequelize.query(
        'ALTER TABLE `conceptos_factura` DROP FOREIGN KEY fk_conceptos_factura_concepto_orden'
      )
    }
    const [cols] = await sequelize.query(
      `SELECT COLUMN_TYPE FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_factura' AND COLUMN_NAME = 'concepto_orden_id'`
    )
    if (cols[0] && !String(cols[0].COLUMN_TYPE).startsWith('int')) {
      await sequelize.query(
        "UPDATE `conceptos_factura` SET concepto_orden_id = NULL WHERE concepto_orden_id IS NOT NULL AND concepto_orden_id NOT REGEXP '^[0-9]+$'"
      )
      await sequelize.query('ALTER TABLE `conceptos_factura` MODIFY concepto_orden_id INT NULL')
    }
    await sequelize.query(
      'ALTER TABLE `conceptos_factura` ADD CONSTRAINT fk_conceptos_factura_concepto_orden FOREIGN KEY (concepto_orden_id) REFERENCES `conceptos_orden_compra` (id)'
    )
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize
    await sequelize.query(
      'ALTER TABLE `conceptos_factura` DROP FOREIGN KEY fk_conceptos_factura_concepto_orden'
    )
    await sequelize.query(
      'ALTER TABLE `conceptos_factura` ADD CONSTRAINT fk_conceptos_factura_concepto_orden FOREIGN KEY (concepto_orden_id) REFERENCES `ordenes_compra` (id)'
    )
  }
}
