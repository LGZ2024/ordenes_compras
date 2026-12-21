const { DataTypes } = require('sequelize')

const REGIMENES = [
  ['605', 'Sueldos y Salarios e Ingresos Asimilados a Salarios', 'fisica'],
  ['606', 'Arrendamiento', 'fisica'],
  ['608', 'Demás ingresos', 'fisica'],
  ['611', 'Ingresos por Dividendos (socios y accionistas)', 'fisica'],
  ['612', 'Personas Físicas con Actividades Empresariales y Profesionales', 'fisica'],
  ['614', 'Ingresos por intereses', 'fisica'],
  ['616', 'Sin obligaciones fiscales', 'fisica'],
  ['621', 'Incorporación Fiscal', 'fisica'],
  ['622', 'Actividades Agrícolas, Ganaderas, Silvícolas y Pesqueras', 'fisica'],
  ['629', 'De los Regímenes Fiscales Preferentes y de las Empresas Multinacionales', 'fisica'],
  ['630', 'Enajenación de acciones en bolsa de valores', 'fisica'],
  ['615', 'Régimen de los ingresos por obtención de premios', 'fisica'],
  ['601', 'General de Ley Personas Morales', 'moral'],
  ['603', 'Personas Morales con Fines no Lucrativos', 'moral'],
  ['609', 'Consolidación', 'moral'],
  ['620', 'Sociedades Cooperativas de Producción que optan por diferir sus ingresos', 'moral'],
  ['622', 'Actividades Agrícolas, Ganaderas, Silvícolas y Pesqueras', 'moral'],
  ['623', 'Opcional para Grupos de Sociedades', 'moral'],
  ['624', 'Coordinados', 'moral'],
  ['628', 'Hidrocarburos', 'moral'],
  ['607', 'Régimen de Enajenación o Adquisición de Bienes', 'moral'],
  ['610', 'Residentes en el Extranjero sin Establecimiento Permanente en México', 'extranjero']
]

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('regimenes_fiscales'))) {
      await queryInterface.createTable('regimenes_fiscales', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        codigo: { type: DataTypes.CHAR(3), allowNull: false },
        nombre: { type: DataTypes.STRING(150), allowNull: false },
        tipo_persona: {
          type: DataTypes.ENUM('fisica', 'moral', 'extranjero'),
          allowNull: false
        },
        activo: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: true },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
      })
      await sequelize.query(
        'ALTER TABLE `regimenes_fiscales` ADD UNIQUE KEY `uq_regimenes_codigo_tipo` (`codigo`, `tipo_persona`)'
      )
      console.log('Tabla regimenes_fiscales creada')
    }
    for (const [codigo, nombre, tipo] of REGIMENES) {
      await sequelize.query(
        'INSERT IGNORE INTO `regimenes_fiscales` (`codigo`, `nombre`, `tipo_persona`, `activo`, `created_at`, `updated_at`) VALUES (?, ?, ?, 1, NOW(), NOW())',
        { replacements: [codigo, nombre, tipo] }
      )
    }

    const [cols] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedores' AND COLUMN_NAME = 'regimen_fiscal_id'`
    )
    if (Number(cols[0].n) === 0) {
      await sequelize.query('ALTER TABLE `proveedores` ADD COLUMN `regimen_fiscal_id` INT NULL')
      console.log('Columna regimen_fiscal_id agregada a proveedores')
    }
    const [fks] = await sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedores'
         AND CONSTRAINT_NAME = 'fk_proveedores_regimen_fiscal'`
    )
    if (fks.length === 0) {
      await sequelize.query(
        'ALTER TABLE `proveedores` ADD CONSTRAINT `fk_proveedores_regimen_fiscal` FOREIGN KEY (`regimen_fiscal_id`) REFERENCES `regimenes_fiscales` (`id`)'
      )
      console.log('FK fk_proveedores_regimen_fiscal agregada')
    }
    const [colsTexto] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proveedores' AND COLUMN_NAME = 'regimen_fiscal'`
    )
    if (Number(colsTexto[0].n) > 0) {
      await sequelize.query('ALTER TABLE `proveedores` DROP COLUMN `regimen_fiscal`')
      console.log('Columna regimen_fiscal (texto) eliminada; se usa regimen_fiscal_id')
    }

    await sequelize.query("INSERT IGNORE INTO `permisos` (`nombre`) VALUES ('regimenes:gestionar')")
    await sequelize.query(
      "INSERT IGNORE INTO `modulos` (`nombre`, `descripcion`) VALUES ('regimenes', 'Módulo regimenes')"
    )
    await sequelize.query("INSERT IGNORE INTO `acciones` (`nombre`) VALUES ('gestionar')")
    await sequelize.query(
      `INSERT IGNORE INTO \`rol_permisos\` (\`rol_id\`, \`permiso_id\`)
       SELECT r.id, p.id FROM \`roles\` r, \`permisos\` p
       WHERE r.nombre = 'admin' AND p.nombre = 'regimenes:gestionar'`
    )
    await sequelize.query(
      `INSERT IGNORE INTO \`permiso_acciones\` (\`permiso_id\`, \`modulo_id\`, \`accion_id\`)
       SELECT p.id, m.id, a.id FROM \`permisos\` p, \`modulos\` m, \`acciones\` a
       WHERE p.nombre = 'regimenes:gestionar' AND m.nombre = 'regimenes' AND a.nombre = 'gestionar'`
    )
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
