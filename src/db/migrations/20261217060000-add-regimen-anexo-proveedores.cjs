module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const addCol = async (column, type, after) => {
      const [cols] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedores' AND COLUMN_NAME = '${column}'`
      )
      if (Number(cols[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`proveedores\` ADD COLUMN \`${column}\` ${type} NULL AFTER \`${after}\``
        )
        console.log(`Columna ${column} agregada a proveedores`)
      }
    }
    await addCol('regimen_fiscal', 'VARCHAR(150)', 'cuenta_bancaria')
    await addCol('anexo_nombre', 'VARCHAR(255)', 'regimen_fiscal')
    await addCol('anexo_ruta', 'VARCHAR(255)', 'anexo_nombre')
    await addCol('anexo_mime', 'VARCHAR(100)', 'anexo_ruta')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
