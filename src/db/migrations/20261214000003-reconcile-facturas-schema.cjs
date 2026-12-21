const FACTURA_TABLE = 'facturas_proveedor'
const CONCEPTO_TABLE = 'conceptos_factura'
const IMPUESTO_TABLE = 'conceptos_factura_impuestos'

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize

    const columnInfo = async (table) => {
      const [rows] = await sequelize.query(
        `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table`,
        { replacements: { table } }
      )
      return new Map(rows.map((row) => [row.COLUMN_NAME, row]))
    }

    const hasColumn = async (table, column) => (await columnInfo(table)).has(column)

    const hasIndex = async (table, indexName) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n
         FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND INDEX_NAME = :indexName`,
        { replacements: { table, indexName } }
      )
      return Number(rows[0].n) > 0
    }

    const indexColumns = async (table, indexName) => {
      const [rows] = await sequelize.query(
        `SELECT COLUMN_NAME
         FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND INDEX_NAME = :indexName
         ORDER BY SEQ_IN_INDEX`,
        { replacements: { table, indexName } }
      )
      return rows.map((row) => row.COLUMN_NAME)
    }

    const hasFk = async (table, column, refTable, refColumn) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n
         FROM information_schema.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = :table
           AND COLUMN_NAME = :column
           AND REFERENCED_TABLE_NAME = :refTable
           AND REFERENCED_COLUMN_NAME = :refColumn`,
        { replacements: { table, column, refTable, refColumn } }
      )
      return Number(rows[0].n) > 0
    }

    const dropForeignKeyOn = async (table, column) => {
      const [rows] = await sequelize.query(
        `SELECT CONSTRAINT_NAME
         FROM information_schema.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = :table
           AND COLUMN_NAME = :column
           AND REFERENCED_TABLE_NAME IS NOT NULL`,
        { replacements: { table, column } }
      )
      for (const row of rows) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` DROP FOREIGN KEY \`${row.CONSTRAINT_NAME}\``
        )
      }
    }

    const addColumnIfMissing = async (table, column, definition) => {
      if (await hasColumn(table, column)) return
      await sequelize.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`)
    }

    await addColumnIfMissing(FACTURA_TABLE, 'moneda', 'CHAR(3) NULL')
    await addColumnIfMissing(FACTURA_TABLE, 'tipo_cambio_mxn', 'DECIMAL(18,8) NULL')
    await addColumnIfMissing(FACTURA_TABLE, 'motivo_rechazo', 'TEXT NULL')
    await addColumnIfMissing(FACTURA_TABLE, 'motivo_cancelacion', 'TEXT NULL')
    await addColumnIfMissing(FACTURA_TABLE, 'revisado_por', 'INT NULL')
    await addColumnIfMissing(FACTURA_TABLE, 'fecha_revision', 'DATETIME NULL')
    // El createTable original omitió orden_compra_id (en dev existía por sync manual)
    await addColumnIfMissing(FACTURA_TABLE, 'orden_compra_id', 'INT NULL')

    await sequelize.query(`UPDATE \`${FACTURA_TABLE}\` SET moneda = 'MXN' WHERE moneda IS NULL`)
    await sequelize.query(
      `UPDATE \`${FACTURA_TABLE}\` SET tipo_cambio_mxn = 1 WHERE tipo_cambio_mxn IS NULL`
    )

    if (!(await hasFk(FACTURA_TABLE, 'orden_compra_id', 'ordenes_compra', 'id'))) {
      await sequelize.query(
        `ALTER TABLE \`${FACTURA_TABLE}\` ADD CONSTRAINT fk_facturas_orden_compra
         FOREIGN KEY (orden_compra_id) REFERENCES \`ordenes_compra\` (id)`
      )
    }

    if (!(await hasFk(FACTURA_TABLE, 'revisado_por', 'usuarios', 'id'))) {
      await sequelize.query(
        `ALTER TABLE \`${FACTURA_TABLE}\` ADD CONSTRAINT fk_facturas_revisado_por
         FOREIGN KEY (revisado_por) REFERENCES \`usuarios\` (id)`
      )
    }

    if (!(await hasIndex(FACTURA_TABLE, 'idx_facturas_orden'))) {
      await sequelize.query(
        `CREATE INDEX idx_facturas_orden ON \`${FACTURA_TABLE}\` (orden_compra_id)`
      )
    }

    if (!(await hasIndex(FACTURA_TABLE, 'uq_factura_uuid_cfdi'))) {
      await sequelize.query(
        `CREATE UNIQUE INDEX uq_factura_uuid_cfdi ON \`${FACTURA_TABLE}\` (uuid_cfdi)`
      )
    }

    const conceptos = await columnInfo(CONCEPTO_TABLE)
    const conceptoOrdenType = String(conceptos.get('concepto_orden_id')?.COLUMN_TYPE || '')
    if (!conceptoOrdenType.startsWith('int')) {
      await dropForeignKeyOn(CONCEPTO_TABLE, 'concepto_orden_id')
      await sequelize.query(
        `UPDATE \`${CONCEPTO_TABLE}\` SET concepto_orden_id = NULL
         WHERE concepto_orden_id IS NOT NULL AND concepto_orden_id NOT REGEXP '^[0-9]+$'`
      )
      await sequelize.query(`ALTER TABLE \`${CONCEPTO_TABLE}\` MODIFY concepto_orden_id INT NULL`)
    }
    if (!(await hasFk(CONCEPTO_TABLE, 'concepto_orden_id', 'conceptos_orden_compra', 'id'))) {
      await dropForeignKeyOn(CONCEPTO_TABLE, 'concepto_orden_id')
      await sequelize.query(
        `ALTER TABLE \`${CONCEPTO_TABLE}\` ADD CONSTRAINT fk_conceptos_factura_concepto_orden
         FOREIGN KEY (concepto_orden_id) REFERENCES \`conceptos_orden_compra\` (id)`
      )
    }

    const conceptoImpuestoType = String(
      conceptos.get('concepto_orden_impuesto_id')?.COLUMN_TYPE || ''
    )
    if (!conceptoImpuestoType.startsWith('int')) {
      await dropForeignKeyOn(CONCEPTO_TABLE, 'concepto_orden_impuesto_id')
      await sequelize.query(
        `UPDATE \`${CONCEPTO_TABLE}\` SET concepto_orden_impuesto_id = NULL
         WHERE concepto_orden_impuesto_id IS NOT NULL
           AND concepto_orden_impuesto_id NOT REGEXP '^[0-9]+$'`
      )
      await sequelize.query(
        `ALTER TABLE \`${CONCEPTO_TABLE}\` MODIFY concepto_orden_impuesto_id INT NULL`
      )
    }
    if (
      !(await hasFk(
        CONCEPTO_TABLE,
        'concepto_orden_impuesto_id',
        'conceptos_orden_impuestos',
        'id'
      ))
    ) {
      await dropForeignKeyOn(CONCEPTO_TABLE, 'concepto_orden_impuesto_id')
      await sequelize.query(
        `ALTER TABLE \`${CONCEPTO_TABLE}\` ADD CONSTRAINT fk_conceptos_factura_concepto_orden_impuesto
         FOREIGN KEY (concepto_orden_impuesto_id) REFERENCES \`conceptos_orden_impuestos\` (id)`
      )
    }

    await addColumnIfMissing(
      IMPUESTO_TABLE,
      'naturaleza',
      "ENUM('traslado','retencion') NOT NULL DEFAULT 'traslado'"
    )
    await sequelize.query(
      `UPDATE \`${IMPUESTO_TABLE}\` SET naturaleza = 'traslado' WHERE naturaleza IS NULL`
    )

    const impuestos = await columnInfo(IMPUESTO_TABLE)
    const impuestoOrdenType = String(impuestos.get('concepto_orden_impuesto_id')?.COLUMN_TYPE || '')
    if (!impuestoOrdenType.startsWith('int')) {
      await dropForeignKeyOn(IMPUESTO_TABLE, 'concepto_orden_impuesto_id')
      await sequelize.query(
        `UPDATE \`${IMPUESTO_TABLE}\` SET concepto_orden_impuesto_id = NULL
         WHERE concepto_orden_impuesto_id IS NOT NULL
           AND concepto_orden_impuesto_id NOT REGEXP '^[0-9]+$'`
      )
      await sequelize.query(
        `ALTER TABLE \`${IMPUESTO_TABLE}\` MODIFY concepto_orden_impuesto_id INT NULL`
      )
    }
    if (
      !(await hasFk(
        IMPUESTO_TABLE,
        'concepto_orden_impuesto_id',
        'conceptos_orden_impuestos',
        'id'
      ))
    ) {
      await dropForeignKeyOn(IMPUESTO_TABLE, 'concepto_orden_impuesto_id')
      await sequelize.query(
        `ALTER TABLE \`${IMPUESTO_TABLE}\` ADD CONSTRAINT fk_conceptos_factura_impuestos_concepto_orden_impuesto
         FOREIGN KEY (concepto_orden_impuesto_id) REFERENCES \`conceptos_orden_impuestos\` (id)`
      )
    }

    if (await hasIndex(IMPUESTO_TABLE, 'uq_concepto_factura_tipo_impuesto')) {
      const cols = await indexColumns(IMPUESTO_TABLE, 'uq_concepto_factura_tipo_impuesto')
      if (cols.join(',') !== 'concepto_factura_id,tipo_impuesto,naturaleza') {
        const [fks] = await sequelize.query(
          `SELECT k.CONSTRAINT_NAME, k.COLUMN_NAME, k.REFERENCED_TABLE_NAME,
                  k.REFERENCED_COLUMN_NAME, r.UPDATE_RULE, r.DELETE_RULE
           FROM information_schema.KEY_COLUMN_USAGE k
           JOIN information_schema.REFERENTIAL_CONSTRAINTS r
             ON r.CONSTRAINT_SCHEMA = k.TABLE_SCHEMA
            AND r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
            AND r.TABLE_NAME = k.TABLE_NAME
           WHERE k.TABLE_SCHEMA = DATABASE()
             AND k.TABLE_NAME = :table
             AND k.REFERENCED_TABLE_NAME IS NOT NULL`,
          { replacements: { table: IMPUESTO_TABLE } }
        )
        for (const fk of fks) {
          await sequelize.query(
            `ALTER TABLE \`${IMPUESTO_TABLE}\` DROP FOREIGN KEY \`${fk.CONSTRAINT_NAME}\``
          )
        }
        await sequelize.query(
          `ALTER TABLE \`${IMPUESTO_TABLE}\` DROP INDEX uq_concepto_factura_tipo_impuesto`
        )
        await sequelize.query(
          `CREATE UNIQUE INDEX uq_concepto_factura_tipo_impuesto
           ON \`${IMPUESTO_TABLE}\` (concepto_factura_id, tipo_impuesto, naturaleza)`
        )
        for (const fk of fks) {
          await sequelize.query(
            `ALTER TABLE \`${IMPUESTO_TABLE}\` ADD CONSTRAINT \`${fk.CONSTRAINT_NAME}\`
             FOREIGN KEY (\`${fk.COLUMN_NAME}\`) REFERENCES \`${fk.REFERENCED_TABLE_NAME}\` (\`${fk.REFERENCED_COLUMN_NAME}\`)
             ON DELETE ${fk.DELETE_RULE} ON UPDATE ${fk.UPDATE_RULE}`
          )
        }
      }
    } else {
      await sequelize.query(
        `CREATE UNIQUE INDEX uq_concepto_factura_tipo_impuesto
         ON \`${IMPUESTO_TABLE}\` (concepto_factura_id, tipo_impuesto, naturaleza)`
      )
    }

    const historial = await columnInfo('historial_estados')
    if (historial.get('entidad_id')?.IS_NULLABLE === 'NO') {
      await sequelize.query('ALTER TABLE `historial_estados` MODIFY entidad_id INT NULL')
    }
    await addColumnIfMissing('historial_estados', 'entidad_uuid', 'CHAR(36) NULL')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: reconciliacion de esquema facturas no reversible automaticamente'
    )
  }
}
