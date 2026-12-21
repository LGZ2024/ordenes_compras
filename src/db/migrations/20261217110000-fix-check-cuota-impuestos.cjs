module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    // Cuota FS: importe = cantidad * tasa_cuota (la app lo calcula; la tabla de
    // impuestos no tiene cantidad, así que el CHECK solo valida tasa/exento y signo.
    const clausula =
      "((`tipo_factor` = 'tasa' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0 AND `importe` = ROUND(`base` * `tasa_cuota` / 100, 4)) OR (`tipo_factor` = 'cuota' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0 AND `importe` >= 0) OR (`tipo_factor` = 'exento' AND `tasa_cuota` IS NULL AND `importe` = 0))"
    for (const tabla of ['conceptos_cotizacion_impuestos', 'conceptos_orden_impuestos']) {
      const [checks] = await sequelize.query(
        `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND CONSTRAINT_TYPE = 'CHECK' AND CONSTRAINT_NAME = 'chk_ci_math'`
      )
      if (checks.length > 0) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` DROP CONSTRAINT \`chk_ci_math\``)
      }
      await sequelize.query(
        `ALTER TABLE \`${tabla}\` ADD CONSTRAINT \`chk_ci_math\` CHECK ${clausula}`
      )
      console.log(`CHECK chk_ci_math actualizado en ${tabla}`)
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
