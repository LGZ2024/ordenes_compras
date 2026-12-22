module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'unidades_medida' AND COLUMN_NAME = 'permite_decimales'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `unidades_medida` ADD COLUMN `permite_decimales` TINYINT(1) NOT NULL DEFAULT 1 AFTER `activo`'
      )
      // Unidades de conteo (pieza/caja/paquete) solo aceptan cantidades enteras
      await sequelize.query(
        `UPDATE \`unidades_medida\` SET \`permite_decimales\` = 0
         WHERE LOWER(\`codigo\`) IN ('pz', 'pza', 'pieza', 'piezas', 'caj', 'caja', 'paq', 'paquete')
            OR LOWER(\`nombre\`) IN ('pieza', 'piezas', 'caja', 'paquete')`
      )
      console.log('Columna permite_decimales agregada a unidades_medida')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
