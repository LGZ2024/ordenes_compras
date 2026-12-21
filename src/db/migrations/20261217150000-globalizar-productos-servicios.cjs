module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const dropIndex = async (tabla, nombre) => {
      const [idx] = await sequelize.query(
        `SELECT INDEX_NAME FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND INDEX_NAME = '${nombre}'`
      )
      if (idx.length > 0) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` DROP INDEX \`${nombre}\``)
        console.log(`Indice ${nombre} eliminado de ${tabla}`)
      }
    }
    const dropFkEmpresa = async (tabla) => {
      const [fks] = await sequelize.query(
        `SELECT CONSTRAINT_NAME AS nombre FROM information_schema.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}'
           AND COLUMN_NAME = 'empresa_id' AND REFERENCED_TABLE_NAME = 'empresas'`
      )
      for (const fk of fks) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` DROP FOREIGN KEY \`${fk.nombre}\``)
        console.log(`FK ${fk.nombre} eliminada de ${tabla}`)
      }
    }
    const addUnique = async (tabla, nombre, columna) => {
      const [idx] = await sequelize.query(
        `SELECT INDEX_NAME FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND INDEX_NAME = '${nombre}'`
      )
      if (idx.length === 0) {
        await sequelize.query(
          `ALTER TABLE \`${tabla}\` ADD UNIQUE KEY \`${nombre}\` (\`${columna}\`)`
        )
        console.log(`Indice unico ${nombre} agregado a ${tabla}`)
      }
    }
    const dropColEmpresa = async (tabla) => {
      const [cols] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND COLUMN_NAME = 'empresa_id'`
      )
      if (Number(cols[0].n) > 0) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` DROP COLUMN \`empresa_id\``)
        console.log(`Columna empresa_id eliminada de ${tabla} (catálogo global)`)
      }
    }

    await dropFkEmpresa('productos')
    await dropFkEmpresa('servicios')
    await dropIndex('productos', 'uq_producto_empresa_sku')
    await dropIndex('servicios', 'uq_servicio_empresa_codigo')
    await dropColEmpresa('productos')
    await dropColEmpresa('servicios')
    // Duplicados entre empresas: conservar el primero, sufijar el resto (sin borrar filas ni romper FKs)
    const dedupe = async (tabla, columna) => {
      const [dups] = await sequelize.query(
        `SELECT ${columna} AS valor FROM \`${tabla}\` WHERE ${columna} IS NOT NULL GROUP BY ${columna} HAVING COUNT(*) > 1`
      )
      for (const dup of dups) {
        const [filas] = await sequelize.query(
          `SELECT id FROM \`${tabla}\` WHERE ${columna} = ? ORDER BY id`,
          { replacements: [dup.valor] }
        )
        for (const fila of filas.slice(1)) {
          await sequelize.query(
            `UPDATE \`${tabla}\` SET ${columna} = LEFT(CONCAT(?, '-E', ?), 50) WHERE id = ?`,
            { replacements: [dup.valor, fila.id, fila.id] }
          )
        }
        console.log(`${tabla}.${columna} duplicado "${dup.valor}" sufijado`)
      }
    }
    await dedupe('productos', 'sku')
    await dedupe('servicios', 'codigo')
    await addUnique('productos', 'uq_producto_sku', 'sku')
    await addUnique('servicios', 'uq_servicio_codigo', 'codigo')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
