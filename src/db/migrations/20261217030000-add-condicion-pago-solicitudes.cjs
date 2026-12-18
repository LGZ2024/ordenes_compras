module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND COLUMN_NAME = 'condicion_pago_id'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `solicitudes_compra` ADD COLUMN `condicion_pago_id` INT NULL'
      )
      console.log('Columna condicion_pago_id agregada a solicitudes_compra')
    }
    const [fks] = await sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND CONSTRAINT_NAME = 'fk_solicitudes_condicion_pago'`
    )
    if (fks.length === 0) {
      await sequelize.query(
        'ALTER TABLE `solicitudes_compra` ADD CONSTRAINT `fk_solicitudes_condicion_pago` FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`)'
      )
      console.log('FK fk_solicitudes_condicion_pago agregada')
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
