module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('cotizaciones'))) return

    // NOTA: uq_cotizacion_solicitud_proveedor (id, solicitud, proveedor) NO se
    // elimina: respalda la FK compuesta fk_cotizacion_version (cadena de versiones).
    const [nuevo] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cotizaciones'
         AND INDEX_NAME = 'uq_cotizacion_solicitud_proveedor_version'`
    )
    if (Number(nuevo[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `cotizaciones` ADD UNIQUE KEY `uq_cotizacion_solicitud_proveedor_version` (`solicitud_id`, `proveedor_id`, `numero_version`)'
      )
      console.log('Backfill: unique solicitud+proveedor+version creado')
    }
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('cotizaciones'))) return

    const [nuevo] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cotizaciones'
         AND INDEX_NAME = 'uq_cotizacion_solicitud_proveedor_version'`
    )
    if (Number(nuevo[0].n) > 0) {
      await sequelize.query(
        'ALTER TABLE `cotizaciones` DROP INDEX `uq_cotizacion_solicitud_proveedor_version`'
      )
    }
  }
}
