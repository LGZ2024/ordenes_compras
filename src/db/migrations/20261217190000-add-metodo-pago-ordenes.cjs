module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ordenes_compra' AND COLUMN_NAME = 'metodo_pago'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        "ALTER TABLE `ordenes_compra` ADD COLUMN `metodo_pago` ENUM('transferencia','deposito','contado') NULL AFTER `condicion_pago_id`"
      )
      console.log('Columna metodo_pago agregada a ordenes_compra')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
