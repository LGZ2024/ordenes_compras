module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'facturas_proveedor' AND COLUMN_NAME = 'created_by'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `facturas_proveedor` ADD COLUMN `created_by` int(11) NULL AFTER `revisado_por`'
      )
      console.log('Columna created_by agregada a facturas_proveedor')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
