module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const pares = [
      ['productos', 'chk_productos_precio'],
      ['servicios', 'chk_servicios_precio']
    ]
    for (const [tabla, check] of pares) {
      if (!(await queryInterface.tableExists(tabla))) continue
      const [chk] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND CONSTRAINT_NAME = '${check}'`
      )
      if (Number(chk[0].n) > 0) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` DROP CONSTRAINT \`${check}\``)
      }
      const [col] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND COLUMN_NAME = 'precio_referencia'`
      )
      if (Number(col[0].n) > 0) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` DROP COLUMN \`precio_referencia\``)
        console.log(`Backfill: precio_referencia eliminada de ${tabla}`)
      }
    }
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize
    for (const [tabla, check] of [
      ['productos', 'chk_productos_precio'],
      ['servicios', 'chk_servicios_precio']
    ]) {
      if (!(await queryInterface.tableExists(tabla))) continue
      const [col] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND COLUMN_NAME = 'precio_referencia'`
      )
      if (Number(col[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${tabla}\` ADD COLUMN \`precio_referencia\` DECIMAL(14,4) NULL`
        )
      }
      const [chk] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND CONSTRAINT_NAME = '${check}'`
      )
      if (Number(chk[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${tabla}\` ADD CONSTRAINT \`${check}\` CHECK (\`precio_referencia\` IS NULL OR \`precio_referencia\` >= 0)`
        )
      }
    }
  }
}
