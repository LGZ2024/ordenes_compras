module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const addCol = async (table, column, type, after) => {
      const [cols] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}'`
      )
      if (Number(cols[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${type} NULL AFTER \`${after}\``
        )
        console.log(`Columna ${column} agregada a ${table}`)
      }
    }
    await addCol('monedas', 'tipo_cambio_mxn', 'DECIMAL(12,4)', 'simbolo')
    await addCol('solicitudes_compra', 'moneda', 'CHAR(3)', 'condicion_pago_id')
    await addCol('solicitudes_compra', 'tipo_cambio_mxn', 'DECIMAL(12,4)', 'moneda')
    await sequelize.query(
      "UPDATE `monedas` SET `tipo_cambio_mxn` = 1.0000 WHERE `codigo` = 'MXN' AND `tipo_cambio_mxn` IS NULL"
    )
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
