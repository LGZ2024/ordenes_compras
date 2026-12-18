const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (await queryInterface.tableExists('conceptos_solicitud_impuestos')) {
      console.log('⚠️  Tabla conceptos_solicitud_impuestos ya existe — se omite')
      return
    }
    await queryInterface.createTable('conceptos_solicitud_impuestos', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      concepto_solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_solicitud', key: 'id' }
      },
      codigo_impuesto: { type: DataTypes.STRING(10), allowNull: false },
      tipo_impuesto: { type: DataTypes.ENUM('traslado', 'retencion'), allowNull: false },
      tipo_factor: { type: DataTypes.ENUM('tasa', 'cuota', 'exento'), allowNull: false },
      tasa_cuota: { type: DataTypes.DECIMAL(18, 8), allowNull: true },
      base: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      importe: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })
    await sequelize.query(
      'CREATE UNIQUE INDEX `uq_impuesto_solicitud_concepto` ON `conceptos_solicitud_impuestos` (`concepto_solicitud_id`, `codigo_impuesto`, `tipo_impuesto`, `tipo_factor`)'
    )
    console.log('Tabla conceptos_solicitud_impuestos creada')
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
