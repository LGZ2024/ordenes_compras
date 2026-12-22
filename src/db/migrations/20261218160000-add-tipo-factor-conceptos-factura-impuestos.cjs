module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_factura_impuestos' AND COLUMN_NAME = 'tipo_factor'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        "ALTER TABLE `conceptos_factura_impuestos` ADD COLUMN `tipo_factor` enum('tasa','cuota','exento') NOT NULL DEFAULT 'tasa' AFTER `naturaleza`"
      )
      await sequelize.query(
        "UPDATE `conceptos_factura_impuestos` SET `tipo_factor` = 'exento' WHERE `exento` = 1"
      )
      console.log('Columna tipo_factor agregada a conceptos_factura_impuestos')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
