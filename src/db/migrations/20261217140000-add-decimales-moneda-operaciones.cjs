module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const tablas = [
      'cotizaciones',
      'ordenes_compra',
      'facturas_proveedor',
      'pagos',
      'solicitudes_compra'
    ]
    for (const tabla of tablas) {
      const [cols] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND COLUMN_NAME = 'decimales_moneda'`
      )
      if (Number(cols[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${tabla}\` ADD COLUMN \`decimales_moneda\` TINYINT NULL AFTER \`moneda\``
        )
        console.log(`Columna decimales_moneda agregada a ${tabla}`)
      }
      // Backfill histórico con los decimales vigentes del catálogo al momento de migrar
      await sequelize.query(
        `UPDATE \`${tabla}\` t JOIN \`monedas\` m ON m.codigo = t.moneda
         SET t.decimales_moneda = m.decimales
         WHERE t.decimales_moneda IS NULL AND t.moneda IS NOT NULL`
      )
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
