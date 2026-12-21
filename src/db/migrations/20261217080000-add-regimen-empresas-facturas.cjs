module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const addCol = async (table, column, after) => {
      const [cols] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}'`
      )
      if (Number(cols[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` INT NULL AFTER \`${after}\``
        )
        console.log(`Columna ${column} agregada a ${table}`)
      }
    }
    const addFk = async (table, column, constraint) => {
      const [fks] = await sequelize.query(
        `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${constraint}'`
      )
      if (fks.length === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${constraint}\` FOREIGN KEY (\`${column}\`) REFERENCES \`regimenes_fiscales\` (\`id\`)`
        )
        console.log(`FK ${constraint} agregada`)
      }
    }
    await addCol('empresas', 'regimen_fiscal_id', 'rfc')
    await addFk('empresas', 'regimen_fiscal_id', 'fk_empresas_regimen_fiscal')
    await addCol('facturas_proveedor', 'regimen_fiscal_emisor_id', 'proveedor_id')
    await addCol('facturas_proveedor', 'regimen_fiscal_receptor_id', 'regimen_fiscal_emisor_id')
    await addFk('facturas_proveedor', 'regimen_fiscal_emisor_id', 'fk_facturas_regimen_emisor')
    await addFk('facturas_proveedor', 'regimen_fiscal_receptor_id', 'fk_facturas_regimen_receptor')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
