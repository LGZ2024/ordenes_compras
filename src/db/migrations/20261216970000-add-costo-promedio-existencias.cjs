module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'inventario_existencias'
         AND COLUMN_NAME = 'costo_promedio_mxn'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `inventario_existencias` ADD COLUMN `costo_promedio_mxn` DECIMAL(14,4) NOT NULL DEFAULT 0'
      )
      console.log('Columna costo_promedio_mxn agregada a inventario_existencias')
    } else {
      console.log('⚠️  Columna costo_promedio_mxn ya existe — se omite')
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
