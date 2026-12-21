module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    await sequelize.query(
      "ALTER TABLE `solicitudes_inventario` MODIFY COLUMN `tipo` ENUM('consumo_interno','traspaso','ajuste','merma') NOT NULL"
    )
    await sequelize.query(
      "ALTER TABLE `movimientos_inventario` MODIFY COLUMN `tipo` ENUM('entrada','salida','ajuste_positivo','ajuste_negativo','devolucion_proveedor','merma') NOT NULL"
    )
    const [checks] = await sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_inventario'
         AND CONSTRAINT_NAME = 'chk_si_tipo_centro_destino' AND CONSTRAINT_TYPE = 'CHECK'`
    )
    if (checks.length > 0) {
      await sequelize.query(
        'ALTER TABLE `solicitudes_inventario` DROP CONSTRAINT `chk_si_tipo_centro_destino`'
      )
    }
    await sequelize.query(
      "ALTER TABLE `solicitudes_inventario` ADD CONSTRAINT `chk_si_tipo_centro_destino` CHECK ((`tipo` = 'consumo_interno' AND `almacen_destino_id` IS NULL AND `centro_costo_id` IS NOT NULL) OR (`tipo` = 'traspaso' AND `almacen_destino_id` IS NOT NULL AND `almacen_destino_id` <> `almacen_origen_id` AND `centro_costo_id` IS NULL) OR (`tipo` IN ('ajuste','merma') AND `almacen_destino_id` IS NULL AND `centro_costo_id` IS NULL))"
    )
    console.log('Enums ajuste/merma agregados')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
