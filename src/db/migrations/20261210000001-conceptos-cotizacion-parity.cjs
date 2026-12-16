const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const table = 'conceptos_cotizacion'
    if (!(await queryInterface.tableExists(table))) {
      console.log(`⚠️  ${table} no existe aún — se omite (incluirla en su migración de creación)`)
      return
    }

    const columnExists = async (name) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${name}'`
      )
      return Number(rows[0].n) > 0
    }

    const addColumn = async (name, definition) => {
      if (!(await columnExists(name))) {
        await queryInterface.addColumn(table, name, definition)
      }
    }

    await addColumn('tipo_concepto', {
      type: DataTypes.ENUM('producto', 'servicio'),
      allowNull: true
    })
    await addColumn('producto_id', { type: DataTypes.INTEGER, allowNull: true })
    await addColumn('servicio_id', { type: DataTypes.INTEGER, allowNull: true })

    const fkExists = async (column) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}' AND REFERENCED_TABLE_NAME IS NOT NULL`
      )
      return Number(rows[0].n) > 0
    }
    if (!(await fkExists('producto_id'))) {
      await sequelize.query(
        `ALTER TABLE \`${table}\` ADD CONSTRAINT \`fk_cc_producto\` FOREIGN KEY (\`producto_id\`) REFERENCES \`productos\` (\`id\`)`
      )
    }
    if (!(await fkExists('servicio_id'))) {
      await sequelize.query(
        `ALTER TABLE \`${table}\` ADD CONSTRAINT \`fk_cc_servicio\` FOREIGN KEY (\`servicio_id\`) REFERENCES \`servicios\` (\`id\`)`
      )
    }

    const [checks] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = 'chk_concepto_cotizacion_catalogo'`
    )
    if (Number(checks[0].n) === 0) {
      await sequelize.query(
        `ALTER TABLE \`${table}\` ADD CONSTRAINT \`chk_concepto_cotizacion_catalogo\` CHECK ((\`tipo_concepto\` = 'producto' AND \`producto_id\` IS NOT NULL AND \`servicio_id\` IS NULL) OR (\`tipo_concepto\` = 'servicio' AND \`servicio_id\` IS NOT NULL AND \`producto_id\` IS NULL))`
      )
    }
  },

  async down() {
    // Reversible only by dropping the added pieces; safe no-op if table absent
    console.log('⚠️  down de cotizacion-parity: columnas/FKs se dejan (inofensivos)')
  }
}
