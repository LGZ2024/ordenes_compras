module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COLUMN_TYPE AS tipo FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario' AND COLUMN_NAME = 'tipo'`
    )
    if (!cols.length) {
      console.log('⚠️  movimientos_inventario.tipo no existe — se omite')
      return
    }
    if (String(cols[0].tipo).includes('devolucion_proveedor')) {
      await sequelize.query(
        "ALTER TABLE `movimientos_inventario` MODIFY COLUMN `tipo` ENUM('entrada','salida','ajuste_positivo','ajuste_negativo','merma') NOT NULL"
      )
      console.log('Enum tipo de movimientos_inventario sin devolucion_proveedor')
    } else {
      console.log(
        'Enum tipo de movimientos_inventario ya no incluye devolucion_proveedor — se omite'
      )
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
