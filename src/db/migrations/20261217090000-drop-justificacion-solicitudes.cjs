module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra' AND COLUMN_NAME = 'justificacion'`
    )
    if (Number(cols[0].n) > 0) {
      await sequelize.query('ALTER TABLE `solicitudes_compra` DROP COLUMN `justificacion`')
      console.log('Columna justificacion eliminada de solicitudes_compra')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
