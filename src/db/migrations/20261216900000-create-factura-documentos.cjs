const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (await queryInterface.tableExists('factura_documentos')) {
      console.log('⚠️  Tabla factura_documentos ya existe — se omite')
      return
    }
    await queryInterface.createTable('factura_documentos', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      factura_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'facturas_proveedor', key: 'id', onDelete: 'CASCADE' }
      },
      tipo: { type: DataTypes.ENUM('pdf', 'xml'), allowNull: false },
      nombre_original: { type: DataTypes.STRING(255), allowNull: false },
      ruta_relativa: { type: DataTypes.STRING(500), allowNull: false },
      mime: { type: DataTypes.STRING(100), allowNull: false },
      tamano_bytes: { type: DataTypes.BIGINT, allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      }
    })
    await sequelize.query(
      'CREATE INDEX `idx_factura_documentos_factura` ON `factura_documentos` (`factura_id`)'
    )
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
