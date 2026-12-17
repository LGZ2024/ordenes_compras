module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    for (const tabla of ['orden_documentos', 'pago_documentos']) {
      const [cols] = await sequelize.query(
        `SELECT COLUMN_TYPE AS tipo FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND COLUMN_NAME = 'tipo'`
      )
      if (cols.length && !String(cols[0].tipo).includes('imagen')) {
        await sequelize.query(
          `ALTER TABLE \`${tabla}\` MODIFY COLUMN \`tipo\` ENUM('pdf','xml','imagen') NOT NULL`
        )
        console.log(`Enum tipo de ${tabla} ahora incluye imagen`)
      } else {
        console.log(`⚠️  Enum tipo de ${tabla} ya incluye imagen — se omite`)
      }
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
