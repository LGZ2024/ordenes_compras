module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'token_version'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `usuarios` ADD COLUMN `token_version` INT NOT NULL DEFAULT 0 AFTER `activo`'
      )
      console.log('Columna token_version agregada a usuarios')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
