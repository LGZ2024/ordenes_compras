module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [rows] = await sequelize.query(
      `SELECT IS_NULLABLE AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_orden_impuestos'
         AND COLUMN_NAME = 'concepto_cotizacion_impuesto_id'`
    )
    if (rows.length && String(rows[0].n).toUpperCase() === 'NO') {
      await sequelize.query(
        'ALTER TABLE `conceptos_orden_impuestos` MODIFY `concepto_cotizacion_impuesto_id` int(11) NULL'
      )
      console.log(
        'concepto_cotizacion_impuesto_id ahora acepta NULL (impuestos capturados en la orden)'
      )
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
