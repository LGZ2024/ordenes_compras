module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize

    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario'
         AND COLUMN_NAME = 'centro_costo_id'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query(
        'ALTER TABLE `movimientos_inventario` ADD COLUMN `centro_costo_id` INT NULL'
      )
      console.log('Columna centro_costo_id agregada a movimientos_inventario')
    } else {
      console.log('⚠️  Columna centro_costo_id ya existe — se omite')
    }

    const [fks] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario'
         AND CONSTRAINT_NAME = 'fk_movinv_centro_costo'`
    )
    if (Number(fks[0].n) === 0) {
      await queryInterface.addConstraint('movimientos_inventario', {
        fields: ['centro_costo_id'],
        type: 'foreign key',
        name: 'fk_movinv_centro_costo',
        references: { table: 'centros_costos', fields: ['id'] }
      })
    }

    const [idx] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'movimientos_inventario'
         AND INDEX_NAME = 'idx_movimientos_centro'`
    )
    if (Number(idx[0].n) === 0) {
      await sequelize.query(
        'CREATE INDEX `idx_movimientos_centro` ON `movimientos_inventario` (`centro_costo_id`)'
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
