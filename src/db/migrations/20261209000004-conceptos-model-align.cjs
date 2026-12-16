const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    if (!(await queryInterface.tableExists('conceptos_solicitud'))) return

    const addColumn = async (name, definition) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conceptos_solicitud' AND COLUMN_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await queryInterface.addColumn('conceptos_solicitud', name, definition)
      }
    }

    // Alineación modelo ↔ DB (los modelos existentes son más ricos que el schema SQL)
    await addColumn('tipo_concepto', {
      type: DataTypes.ENUM('producto', 'servicio'),
      allowNull: true
    })
    await addColumn('producto_id', { type: DataTypes.INTEGER, allowNull: true })
    await addColumn('servicio_id', { type: DataTypes.INTEGER, allowNull: true })
    await addColumn('moneda_estimacion', {
      type: DataTypes.CHAR(3),
      allowNull: false,
      defaultValue: 'MXN'
    })
    await addColumn('tipo_cambio_mxn_estimado', {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: false,
      defaultValue: 1
    })
  },

  async down(queryInterface) {
    if (!(await queryInterface.tableExists('conceptos_solicitud'))) return
    for (const name of [
      'tipo_concepto',
      'producto_id',
      'servicio_id',
      'moneda_estimacion',
      'tipo_cambio_mxn_estimado'
    ]) {
      await queryInterface.removeColumn('conceptos_solicitud', name)
    }
  }
}
