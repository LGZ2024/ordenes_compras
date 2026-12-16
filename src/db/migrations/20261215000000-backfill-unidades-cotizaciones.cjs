module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const exists = async (table) => queryInterface.tableExists(table)

    if (!(await exists('conceptos_cotizacion'))) {
      console.log('⚠️  Tabla conceptos_cotizacion no existe — backfill omitido')
      return
    }

    const joins = []
    if (await exists('conceptos_solicitud')) {
      joins.push('LEFT JOIN conceptos_solicitud cs ON cs.id = cc.concepto_solicitud_id')
    }
    if (await exists('productos')) {
      joins.push('LEFT JOIN productos p ON p.id = cc.producto_id')
    }
    if (await exists('servicios')) {
      joins.push('LEFT JOIN servicios s ON s.id = cc.servicio_id')
    }

    const sources = []
    if (await exists('conceptos_solicitud')) sources.push('cs.unidad_medida_id')
    if (await exists('productos')) sources.push('p.unidad_medida_id')
    if (await exists('servicios')) sources.push('s.unidad_medida_id')
    if (!sources.length) return

    const coalesce = `COALESCE(${sources.join(', ')})`

    const [result] = await sequelize.query(
      `UPDATE conceptos_cotizacion cc
       ${joins.join('\n       ')}
       SET cc.unidad_medida_id = ${coalesce}
       WHERE cc.unidad_medida_id IS NULL
         AND ${coalesce} IS NOT NULL`
    )
    console.log(`Backfill unidades cotizaciones: ${result?.affectedRows ?? 0} fila(s)`)

    if (await exists('conceptos_orden_compra')) {
      const [ordenResult] = await sequelize.query(
        `UPDATE conceptos_orden_compra co
         JOIN conceptos_cotizacion cc ON cc.id = co.concepto_cotizacion_id
         SET co.unidad_medida_id = cc.unidad_medida_id
         WHERE co.unidad_medida_id IS NULL AND cc.unidad_medida_id IS NOT NULL`
      )
      console.log(`Backfill unidades órdenes: ${ordenResult?.affectedRows ?? 0} fila(s)`)
    }
  },

  async down() {
    return Promise.resolve()
  }
}
