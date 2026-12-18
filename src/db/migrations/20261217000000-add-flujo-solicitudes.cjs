module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const [cols] = await sequelize.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND COLUMN_NAME IN ('requiere_cotizacion', 'proveedor_id')`
    )
    const existentes = new Set(cols.map((c) => c.COLUMN_NAME))
    if (!existentes.has('requiere_cotizacion')) {
      await sequelize.query(
        'ALTER TABLE `solicitudes_compra` ADD COLUMN `requiere_cotizacion` TINYINT(1) NOT NULL DEFAULT 1'
      )
      console.log('Columna requiere_cotizacion agregada a solicitudes_compra')
    } else {
      console.log('⚠️  Columna requiere_cotizacion ya existe — se omite')
    }
    if (!existentes.has('proveedor_id')) {
      await sequelize.query('ALTER TABLE `solicitudes_compra` ADD COLUMN `proveedor_id` INT NULL')
      console.log('Columna proveedor_id agregada a solicitudes_compra')
    } else {
      console.log('⚠️  Columna proveedor_id ya existe — se omite')
    }
    const [fks] = await sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND CONSTRAINT_NAME = 'fk_solicitudes_proveedor'`
    )
    if (fks.length === 0) {
      await sequelize.query(
        'ALTER TABLE `solicitudes_compra` ADD CONSTRAINT `fk_solicitudes_proveedor` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`)'
      )
      console.log('FK fk_solicitudes_proveedor agregada a solicitudes_compra')
    } else {
      console.log('⚠️  FK fk_solicitudes_proveedor ya existe — se omite')
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
