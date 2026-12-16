module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    for (const table of ['almacenes', 'centros_costos']) {
      if (!(await queryInterface.tableExists(table))) continue
      const [rows] = await sequelize.query(`SHOW COLUMNS FROM \`${table}\` WHERE Field = 'activo'`)
      if (rows.length > 0 && rows[0].Null === 'YES') {
        await sequelize.query(
          `ALTER TABLE \`${table}\` MODIFY \`activo\` BOOLEAN NOT NULL DEFAULT true`
        )
      }
    }
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize
    for (const table of ['almacenes', 'centros_costos']) {
      if (!(await queryInterface.tableExists(table))) continue
      await sequelize.query(`ALTER TABLE \`${table}\` MODIFY \`activo\` BOOLEAN DEFAULT true`)
    }
  }
}
