const { DataTypes } = require('sequelize')

const withUpdatedAt = (table) =>
  'ALTER TABLE `' +
  table +
  '` MODIFY `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize
    const ensure = async (name, definition) => {
      if (await queryInterface.tableExists(name)) {
        console.log(`⚠️  Tabla ${name} ya existe — se omite`)
        return false
      }
      await queryInterface.createTable(name, definition)
      return true
    }

    const fkExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      return Number(rows[0].n) > 0
    }
    const addFk = async (table, name, fields, refTable, refFields) => {
      if (!(await queryInterface.tableExists(table))) return
      if (await fkExists(table, name)) return
      await queryInterface.addConstraint(table, {
        fields,
        type: 'foreign key',
        name,
        references: { table: refTable, fields: refFields }
      })
    }
    const addUnique = async (table, name, fields) => {
      if (!(await queryInterface.tableExists(table))) return
      if (await fkExists(table, name)) return
      const [idx] = await sequelize.query(
        `SELECT DISTINCT NON_UNIQUE FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${name}'`
      )
      if (idx.length > 0 && Number(idx[0].NON_UNIQUE) === 1) {
        await sequelize.query(`DROP INDEX \`${name}\` ON \`${table}\``)
      }
      await queryInterface.addConstraint(table, {
        fields,
        type: 'unique',
        name
      })
    }
    const addCheck = async (table, name, clause) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${name}\` CHECK (${clause})`
        )
      }
    }
    const addIndex = async (table, name, cols) => {
      if (!(await queryInterface.tableExists(table))) return
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${name}'`
      )
      if (Number(rows[0].n) === 0) {
        await sequelize.query(
          `CREATE INDEX \`${name}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(', ')})`
        )
      }
    }

    const createdRecepciones = await ensure('recepciones', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      orden_compra_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'ordenes_compra', key: 'id' }
      },
      almacen_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'almacenes', key: 'id' }
      },
      folio: { type: DataTypes.STRING(30), allowNull: false },
      fecha_recepcion: { type: DataTypes.DATE, allowNull: false },
      recibido_por: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      observaciones: { type: DataTypes.TEXT, allowNull: true },
      estado: {
        type: DataTypes.ENUM('parcial', 'completa', 'rechazada'),
        allowNull: false,
        defaultValue: 'parcial'
      },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      deleted_at: { type: DataTypes.DATE, allowNull: true }
    })

    const createdConceptos = await ensure('conceptos_recepcion', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      recepcion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'recepciones', key: 'id', onDelete: 'CASCADE' }
      },
      orden_compra_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'ordenes_compra', key: 'id' }
      },
      concepto_orden_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_orden_compra', key: 'id' }
      },
      cantidad_recibida: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      cantidad_rechazada: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      observaciones: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    if (createdRecepciones) await sequelize.query(withUpdatedAt('recepciones'))
    if (createdConceptos) await sequelize.query(withUpdatedAt('conceptos_recepcion'))

    // Uniques del PADRE primero: MySQL exige índice único previo para FK compuestas
    await addUnique('recepciones', 'uq_recepcion_orden_id', ['id', 'orden_compra_id'])

    await addFk(
      'conceptos_recepcion',
      'fk_concepto_recepcion_recepcion',
      ['recepcion_id', 'orden_compra_id'],
      'recepciones',
      ['id', 'orden_compra_id']
    )
    await addFk(
      'conceptos_recepcion',
      'fk_concepto_recepcion_orden',
      ['concepto_orden_id', 'orden_compra_id'],
      'conceptos_orden_compra',
      ['id', 'orden_compra_id']
    )

    await addUnique('recepciones', 'uq_recepciones_folio', ['folio'])
    await addUnique('conceptos_recepcion', 'uq_recepcion_concepto_orden', [
      'recepcion_id',
      'concepto_orden_id'
    ])
    await addIndex('recepciones', 'idx_recepciones_orden', ['orden_compra_id'])

    await addCheck('conceptos_recepcion', 'chk_rc_recibida', '`cantidad_recibida` >= 0')
    await addCheck('conceptos_recepcion', 'chk_rc_rechazada', '`cantidad_rechazada` >= 0')
  },

  async down() {
    // Fail-closed (ruling Task1): up() usa guards y puede omitir objetos preexistentes;
    // down() no puede probar propiedad → rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
