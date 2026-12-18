module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const cambiar = async (table, column, type, nullable, def) => {
      const [cols] = await sequelize.query(
        `SELECT COLUMN_TYPE FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}'`
      )
      if (!cols.length) return
      const actual = String(cols[0].COLUMN_TYPE).toLowerCase()
      if (actual === type.toLowerCase()) return
      await sequelize.query(
        `ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` ${type} ${nullable ? 'NULL' : 'NOT NULL'}${def ? ` DEFAULT ${def}` : ''}`
      )
      console.log(`${table}.${column} -> ${type}`)
    }
    await cambiar('conceptos_solicitud', 'precio_estimado', 'DECIMAL(14,4)', true)
    for (const col of ['monto_asignado', 'monto_reservado', 'monto_comprometido', 'monto_real']) {
      await cambiar('presupuestos_centro_costo', col, 'DECIMAL(14,4)', false, '0')
    }
    await cambiar('movimientos_presupuesto', 'monto', 'DECIMAL(14,4)', false)
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: reducir decimales puede truncar montos; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
