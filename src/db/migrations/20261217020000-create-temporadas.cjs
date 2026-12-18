const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('temporadas'))) {
      await queryInterface.createTable('temporadas', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        temporada: { type: DataTypes.STRING(20), allowNull: false, unique: true },
        activo: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: true },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
      })
      console.log('Tabla temporadas creada')
    } else {
      console.log('⚠️  Tabla temporadas ya existe — se omite')
    }

    await sequelize.query(
      "INSERT IGNORE INTO `temporadas` (`temporada`, `activo`, `created_at`, `updated_at`) VALUES ('2026-2027', 1, NOW(), NOW())"
    )

    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND COLUMN_NAME = 'temporada_id'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query('ALTER TABLE `solicitudes_compra` ADD COLUMN `temporada_id` INT NULL')
      console.log('Columna temporada_id agregada a solicitudes_compra')
    }

    const [fks] = await sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND CONSTRAINT_NAME = 'fk_solicitudes_temporada'`
    )
    if (fks.length === 0) {
      await sequelize.query(
        'ALTER TABLE `solicitudes_compra` ADD CONSTRAINT `fk_solicitudes_temporada` FOREIGN KEY (`temporada_id`) REFERENCES `temporadas` (`id`)'
      )
      console.log('FK fk_solicitudes_temporada agregada')
    }

    const [colsMetodo] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'solicitudes_compra'
         AND COLUMN_NAME = 'metodo_pago'`
    )
    if (Number(colsMetodo[0].n) === 0) {
      await sequelize.query(
        "ALTER TABLE `solicitudes_compra` ADD COLUMN `metodo_pago` ENUM('transferencia','deposito','contado') NULL"
      )
      console.log('Columna metodo_pago agregada a solicitudes_compra')
    }

    // Permiso del catálogo para el rol admin (idempotente)
    await sequelize.query(
      "INSERT IGNORE INTO `permisos` (`nombre`) VALUES ('temporadas:gestionar')"
    )
    await sequelize.query(
      `INSERT IGNORE INTO \`modulos\` (\`nombre\`, \`descripcion\`) VALUES ('temporadas', 'Módulo temporadas')`
    )
    await sequelize.query("INSERT IGNORE INTO `acciones` (`nombre`) VALUES ('gestionar')")
    await sequelize.query(
      `INSERT IGNORE INTO \`rol_permisos\` (\`rol_id\`, \`permiso_id\`)
       SELECT r.id, p.id FROM \`roles\` r, \`permisos\` p
       WHERE r.nombre = 'admin' AND p.nombre = 'temporadas:gestionar'`
    )
    await sequelize.query(
      `INSERT IGNORE INTO \`permiso_acciones\` (\`permiso_id\`, \`modulo_id\`, \`accion_id\`)
       SELECT p.id, m.id, a.id FROM \`permisos\` p, \`modulos\` m, \`acciones\` a
       WHERE p.nombre = 'temporadas:gestionar' AND m.nombre = 'temporadas' AND a.nombre = 'gestionar'`
    )
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
