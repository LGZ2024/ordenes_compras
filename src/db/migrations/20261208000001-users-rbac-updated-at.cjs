const TABLES = ['empresas', 'roles', 'usuarios', 'modulos', 'permisos']

module.exports = {
  async up(queryInterface) {
    for (const table of TABLES) {
      if (!(await queryInterface.tableExists(table))) continue
      await queryInterface.sequelize.query(
        'ALTER TABLE `' +
          table +
          '` MODIFY `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
      )
    }
  },

  async down(queryInterface) {
    for (const table of TABLES) {
      if (!(await queryInterface.tableExists(table))) continue
      await queryInterface.sequelize.query(
        'ALTER TABLE `' + table + '` MODIFY `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP'
      )
    }
  }
}
