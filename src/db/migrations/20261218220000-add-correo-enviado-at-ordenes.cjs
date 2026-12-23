module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [rows] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ordenes_compra' AND COLUMN_NAME = 'correo_enviado_at'`
    )
    if (Number(rows[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `ordenes_compra` ADD COLUMN `correo_enviado_at` datetime NULL DEFAULT NULL'
      )
    }
    console.log('Columna correo_enviado_at agregada a ordenes_compra')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
