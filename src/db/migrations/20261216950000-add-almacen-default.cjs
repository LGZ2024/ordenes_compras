module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'almacenes'
         AND COLUMN_NAME = 'es_default'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `almacenes` ADD COLUMN `es_default` TINYINT(1) NOT NULL DEFAULT 0'
      )
      console.log('Columna es_default agregada a almacenes')
    } else {
      console.log('⚠️  Columna es_default ya existe — se omite')
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
