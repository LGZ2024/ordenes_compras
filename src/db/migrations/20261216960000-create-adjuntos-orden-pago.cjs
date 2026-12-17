const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const ensure = async (name, definition) => {
      if (await queryInterface.tableExists(name)) {
        console.log(`⚠️  Tabla ${name} ya existe — se omite`)
        return
      }
      await queryInterface.createTable(name, definition)
    }
    const idx = async (table, name, cols) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `CREATE INDEX \`${name}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(', ')})`
        )
      }
    }
    const campos = (fkCampo, tablaRef) => ({
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      [fkCampo]: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: tablaRef, key: 'id', onDelete: 'CASCADE' }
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

    await ensure('orden_documentos', campos('orden_compra_id', 'ordenes_compra'))
    await ensure('pago_documentos', campos('pago_id', 'pagos'))
    await idx('orden_documentos', 'idx_orden_documentos_orden', ['orden_compra_id'])
    await idx('pago_documentos', 'idx_pago_documentos_pago', ['pago_id'])
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
