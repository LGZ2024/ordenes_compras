module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('facturas_proveedor'))) return

    const [fk] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'facturas_proveedor'
         AND COLUMN_NAME = 'moneda' AND REFERENCED_TABLE_NAME = 'monedas'`
    )
    if (Number(fk[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `facturas_proveedor` ADD CONSTRAINT `fk_facturas_proveedor_moneda` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`)'
      )
      console.log('Backfill: FK facturas_proveedor.moneda -> monedas.codigo creada')
    }
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('facturas_proveedor'))) return

    const [fk] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'facturas_proveedor'
         AND CONSTRAINT_NAME = 'fk_facturas_proveedor_moneda' AND CONSTRAINT_TYPE = 'FOREIGN KEY'`
    )
    if (Number(fk[0].n) > 0) {
      await sequelize.query(
        'ALTER TABLE `facturas_proveedor` DROP FOREIGN KEY `fk_facturas_proveedor_moneda`'
      )
    }
  }
}
