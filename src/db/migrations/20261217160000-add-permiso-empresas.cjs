module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    await sequelize.query("INSERT IGNORE INTO `permisos` (`nombre`) VALUES ('empresas:gestionar')")
    await sequelize.query(
      "INSERT IGNORE INTO `modulos` (`nombre`, `descripcion`) VALUES ('empresas', 'Módulo empresas')"
    )
    await sequelize.query("INSERT IGNORE INTO `acciones` (`nombre`) VALUES ('gestionar')")
    await sequelize.query(
      `INSERT IGNORE INTO \`rol_permisos\` (\`rol_id\`, \`permiso_id\`)
       SELECT r.id, p.id FROM \`roles\` r, \`permisos\` p
       WHERE r.nombre = 'admin' AND p.nombre = 'empresas:gestionar'`
    )
    await sequelize.query(
      `INSERT IGNORE INTO \`permiso_acciones\` (\`permiso_id\`, \`modulo_id\`, \`accion_id\`)
       SELECT p.id, m.id, a.id FROM \`permisos\` p, \`modulos\` m, \`acciones\` a
       WHERE p.nombre = 'empresas:gestionar' AND m.nombre = 'empresas' AND a.nombre = 'gestionar'`
    )
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
