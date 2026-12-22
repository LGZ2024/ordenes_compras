const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const Sequelize = DataTypes
    const sequelize = queryInterface.sequelize
    const existeColumna = async (tabla, columna) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tabla}' AND COLUMN_NAME = '${columna}'`
      )
      return Number(rows[0].n) > 0
    }
    const existeConstraint = async (nombre) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND CONSTRAINT_NAME = '${nombre}'`
      )
      return Number(rows[0].n) > 0
    }

    const [tablas] = await sequelize.query(
      `SELECT COUNT(*) AS n FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'metodos_pago'`
    )
    if (Number(tablas[0].n) === 0) {
      await queryInterface.createTable('metodos_pago', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        nombre: { type: Sequelize.STRING(100), allowNull: false, unique: true },
        activo: { type: Sequelize.BOOLEAN, allowNull: true, defaultValue: true },
        created_at: { type: Sequelize.DATE, allowNull: true, defaultValue: Sequelize.NOW },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: true,
          defaultValue: Sequelize.NOW
        }
      })
    }
    await sequelize.query(
      `INSERT IGNORE INTO \`metodos_pago\` (\`nombre\`) VALUES
        ('Transferencia'), ('Depósito'), ('Efectivo'), ('Cheque'), ('Tarjeta'), ('Otro')`
    )

    for (const tabla of ['ordenes_compra', 'solicitudes_compra', 'pagos']) {
      if (!(await existeColumna(tabla, 'metodo_pago_id'))) {
        await sequelize.query(`ALTER TABLE \`${tabla}\` ADD COLUMN \`metodo_pago_id\` int(11) NULL`)
      }
    }

    // Backfill desde los enums legacy (contado -> Efectivo)
    if (await existeColumna('ordenes_compra', 'metodo_pago')) {
      await sequelize.query(
        `UPDATE \`ordenes_compra\` o JOIN \`metodos_pago\` mp
           ON mp.\`nombre\` = CASE o.\`metodo_pago\`
             WHEN 'transferencia' THEN 'Transferencia'
             WHEN 'deposito' THEN 'Depósito'
             WHEN 'contado' THEN 'Efectivo'
           END
         SET o.\`metodo_pago_id\` = mp.\`id\`
         WHERE o.\`metodo_pago\` IS NOT NULL AND o.\`metodo_pago_id\` IS NULL`
      )
    }
    if (await existeColumna('solicitudes_compra', 'metodo_pago')) {
      await sequelize.query(
        `UPDATE \`solicitudes_compra\` s JOIN \`metodos_pago\` mp
           ON mp.\`nombre\` = CASE s.\`metodo_pago\`
             WHEN 'transferencia' THEN 'Transferencia'
             WHEN 'deposito' THEN 'Depósito'
             WHEN 'contado' THEN 'Efectivo'
           END
         SET s.\`metodo_pago_id\` = mp.\`id\`
         WHERE s.\`metodo_pago\` IS NOT NULL AND s.\`metodo_pago_id\` IS NULL`
      )
    }
    if (await existeColumna('pagos', 'metodo')) {
      await sequelize.query(
        `UPDATE \`pagos\` p JOIN \`metodos_pago\` mp ON LOWER(mp.\`nombre\`) = LOWER(p.\`metodo\`)
         SET p.\`metodo_pago_id\` = mp.\`id\`
         WHERE p.\`metodo_pago_id\` IS NULL`
      )
    }

    const fks = [
      ['ordenes_compra', 'fk_ordenes_metodo_pago'],
      ['solicitudes_compra', 'fk_solicitudes_metodo_pago'],
      ['pagos', 'fk_pagos_metodo_pago']
    ]
    for (const [tabla, nombre] of fks) {
      if (!(await existeConstraint(nombre))) {
        await sequelize.query(
          `ALTER TABLE \`${tabla}\` ADD CONSTRAINT \`${nombre}\` FOREIGN KEY (\`metodo_pago_id\`) REFERENCES \`metodos_pago\` (\`id\`) ON DELETE RESTRICT`
        )
      }
    }

    if (await existeColumna('ordenes_compra', 'metodo_pago')) {
      await sequelize.query('ALTER TABLE `ordenes_compra` DROP COLUMN `metodo_pago`')
    }
    if (await existeColumna('solicitudes_compra', 'metodo_pago')) {
      await sequelize.query('ALTER TABLE `solicitudes_compra` DROP COLUMN `metodo_pago`')
    }
    if (await existeColumna('pagos', 'metodo')) {
      await sequelize.query('ALTER TABLE `pagos` DROP COLUMN `metodo`')
    }
    console.log('Catálogo metodos_pago creado y enums migrados a metodo_pago_id')
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
