module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'presupuestos_centro_costo' AND COLUMN_NAME = 'grupo'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        "ALTER TABLE `presupuestos_centro_costo` ADD COLUMN `grupo` VARCHAR(50) NOT NULL DEFAULT '' AFTER `mes`"
      )
      console.log('Columna grupo agregada a presupuestos_centro_costo')
    }
    const [idxNuevo] = await sequelize.query(
      `SELECT INDEX_NAME FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'presupuestos_centro_costo'
         AND INDEX_NAME = 'uq_presupuesto_centro_periodo_grupo'`
    )
    if (idxNuevo.length === 0) {
      await sequelize.query(
        'ALTER TABLE `presupuestos_centro_costo` ADD UNIQUE KEY `uq_presupuesto_centro_periodo_grupo` (`empresa_id`, `centro_costo_id`, `anio`, `mes`, `grupo`)'
      )
      console.log('Indice uq_presupuesto_centro_periodo_grupo agregado')
    }
    const [idx] = await sequelize.query(
      `SELECT INDEX_NAME FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'presupuestos_centro_costo'
         AND INDEX_NAME = 'uq_presupuesto_centro_periodo'`
    )
    if (idx.length > 0) {
      await sequelize.query(
        'ALTER TABLE `presupuestos_centro_costo` DROP INDEX `uq_presupuesto_centro_periodo`'
      )
      console.log('Indice uq_presupuesto_centro_periodo eliminado')
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
