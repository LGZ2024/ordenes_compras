const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const Sequelize = DataTypes
    const sequelize = queryInterface.sequelize
    const existeConstraint = async (nombre) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND CONSTRAINT_NAME = '${nombre}'`
      )
      return Number(rows[0].n) > 0
    }

    const [tablas] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'metodos_pago_claves_sat'`
    )
    if (Number(tablas[0].n) === 0) {
      await queryInterface.createTable('metodos_pago_claves_sat', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        metodo_pago_id: { type: Sequelize.INTEGER, allowNull: false },
        clave_sat: { type: Sequelize.CHAR(2), allowNull: false },
        created_at: { type: Sequelize.DATE, allowNull: true, defaultValue: Sequelize.NOW },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: true,
          defaultValue: Sequelize.NOW
        }
      })
      if (!(await existeConstraint('uq_metodo_clave_sat'))) {
        await sequelize.query(
          'ALTER TABLE `metodos_pago_claves_sat` ADD CONSTRAINT `uq_metodo_clave_sat` UNIQUE (`metodo_pago_id`, `clave_sat`)'
        )
      }
    }
    if (!(await existeConstraint('fk_claves_sat_metodo'))) {
      await sequelize.query(
        'ALTER TABLE `metodos_pago_claves_sat` ADD CONSTRAINT `fk_claves_sat_metodo` FOREIGN KEY (`metodo_pago_id`) REFERENCES `metodos_pago` (`id`) ON DELETE CASCADE'
      )
    }

    // Backfill desde el mapeo que vivía en código (FORMAS_SAT_POR_METODO)
    const siembra = [
      ['Transferencia', '03'],
      ['Efectivo', '01'],
      ['Cheque', '02'],
      ['Tarjeta', '04'],
      ['Tarjeta', '28'],
      ['Depósito', '01'],
      ['Depósito', '03']
    ]
    for (const [nombre, clave] of siembra) {
      await sequelize.query(
        `INSERT IGNORE INTO \`metodos_pago_claves_sat\` (\`metodo_pago_id\`, \`clave_sat\`)
         SELECT \`id\`, '${clave}' FROM \`metodos_pago\` WHERE \`nombre\` = '${nombre}'`
      )
    }
    console.log('Tabla metodos_pago_claves_sat creada y sembrada desde el mapeo en código')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
