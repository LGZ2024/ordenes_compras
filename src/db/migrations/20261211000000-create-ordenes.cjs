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

    await ensure('ordenes_compra', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      folio: { type: DataTypes.STRING(30), allowNull: false },
      solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'solicitudes_compra', key: 'id' }
      },
      proveedor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'proveedores', key: 'id' }
      },
      cotizacion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'cotizaciones', key: 'id' }
      },
      fecha_orden: { type: DataTypes.DATEONLY, allowNull: false },
      subtotal: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      impuestos: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      retenciones: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      moneda: {
        type: DataTypes.CHAR(3),
        allowNull: false,
        defaultValue: 'MXN',
        references: { model: 'monedas', key: 'codigo' }
      },
      tipo_cambio_mxn: { type: DataTypes.DECIMAL(18, 8), allowNull: false },
      condicion_pago_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'condiciones_pago', key: 'id' }
      },
      fecha_entrega: { type: DataTypes.DATEONLY, allowNull: true },
      facturacion_cerrada_en: { type: DataTypes.DATE, allowNull: true },
      facturacion_cerrada_por: { type: DataTypes.INTEGER, allowNull: true },
      estado: {
        type: DataTypes.ENUM(
          'borrador',
          'pendiente_aprobacion',
          'generada',
          'enviada',
          'completada',
          'rechazada',
          'cancelada'
        ),
        allowNull: false,
        defaultValue: 'borrador'
      },
      elaborado_por: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      deleted_at: { type: DataTypes.DATE, allowNull: true },
      created_by: { type: DataTypes.INTEGER, allowNull: true },
      updated_by: { type: DataTypes.INTEGER, allowNull: true },
      deleted_by: { type: DataTypes.INTEGER, allowNull: true }
    })

    await ensure('orden_aprobaciones', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      orden_compra_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'ordenes_compra', key: 'id', onDelete: 'CASCADE' }
      },
      nivel: { type: DataTypes.SMALLINT, allowNull: false },
      aprobador_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' }
      },
      estado: {
        type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada'),
        allowNull: false,
        defaultValue: 'pendiente'
      },
      fecha_decision: { type: DataTypes.DATE, allowNull: true },
      comentario: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    await ensure('conceptos_orden_compra', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      orden_compra_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'ordenes_compra', key: 'id', onDelete: 'CASCADE' }
      },
      cotizacion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'cotizaciones', key: 'id' }
      },
      concepto_cotizacion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_cotizacion', key: 'id' }
      },
      descripcion: { type: DataTypes.TEXT, allowNull: false },
      tipo_concepto: {
        type: DataTypes.ENUM('producto', 'servicio'),
        allowNull: true
      },
      producto_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'productos', key: 'id' }
      },
      servicio_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'servicios', key: 'id' }
      },
      cantidad: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      unidad_medida_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'unidades_medida', key: 'id' }
      },
      precio_unitario: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      impuestos: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      retenciones: { type: DataTypes.DECIMAL(14, 4), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      deleted_at: { type: DataTypes.DATE, allowNull: true },
      created_by: { type: DataTypes.INTEGER, allowNull: true },
      updated_by: { type: DataTypes.INTEGER, allowNull: true },
      deleted_by: { type: DataTypes.INTEGER, allowNull: true }
    })

    await ensure('conceptos_orden_impuestos', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      concepto_orden_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_orden_compra', key: 'id', onDelete: 'CASCADE' }
      },
      concepto_cotizacion_impuesto_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'conceptos_cotizacion_impuestos', key: 'id' }
      },
      codigo_impuesto: { type: DataTypes.STRING(10), allowNull: false },
      tipo_impuesto: {
        type: DataTypes.ENUM('traslado', 'retencion'),
        allowNull: false
      },
      tipo_factor: {
        type: DataTypes.ENUM('tasa', 'cuota', 'exento'),
        allowNull: false
      },
      tasa_cuota: { type: DataTypes.DECIMAL(18, 8), allowNull: true },
      base: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      importe: { type: DataTypes.DECIMAL(14, 4), allowNull: false },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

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
      // Si existe un índice NO-unique con el mismo nombre (bug previo de addIndex), dropearlo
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
    const columnExists = async (table, column) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}'`
      )
      return Number(rows[0].n) > 0
    }

    // Uniques del PADRE primero: MySQL exige índice único previo para FK compuestas
    await addUnique('ordenes_compra', 'uq_orden_cotizacion', ['id', 'cotizacion_id'])

    // FKs compuestas (orden ↔ cotización; concepto ↔ cotización)
    await addFk(
      'ordenes_compra',
      'fk_orden_cotizacion',
      ['cotizacion_id', 'solicitud_id', 'proveedor_id'],
      'cotizaciones',
      ['id', 'solicitud_id', 'proveedor_id']
    )
    await addFk(
      'conceptos_orden_compra',
      'fk_concepto_orden_orden',
      ['orden_compra_id', 'cotizacion_id'],
      'ordenes_compra',
      ['id', 'cotizacion_id']
    )
    await addFk(
      'conceptos_orden_compra',
      'fk_concepto_orden_cotizacion',
      ['concepto_cotizacion_id', 'cotizacion_id'],
      'conceptos_cotizacion',
      ['id', 'cotizacion_id']
    )

    await addUnique('orden_aprobaciones', 'uq_orden_aprobacion_nivel', ['orden_compra_id', 'nivel'])
    await addUnique('conceptos_orden_compra', 'uq_orden_concepto_cotizacion', [
      'orden_compra_id',
      'concepto_cotizacion_id'
    ])
    await addUnique('conceptos_orden_compra', 'uq_concepto_orden_id', ['id', 'orden_compra_id'])
    await addUnique('conceptos_orden_impuestos', 'uq_impuesto_orden_concepto', [
      'concepto_orden_id',
      'concepto_cotizacion_impuesto_id'
    ])

    await addIndex('ordenes_compra', 'idx_ordenes_estado', ['estado'])
    await addUnique('ordenes_compra', 'uq_ordenes_folio', ['folio'])

    // Columna generada: una orden activa por cotización (paridad schema)
    if (
      (await queryInterface.tableExists('ordenes_compra')) &&
      !(await columnExists('ordenes_compra', 'cotizacion_orden_activa'))
    ) {
      await sequelize.query(
        "ALTER TABLE `ordenes_compra` ADD COLUMN `cotizacion_orden_activa` INT GENERATED ALWAYS AS (CASE WHEN `estado` NOT IN ('cancelada', 'rechazada') AND `deleted_at` IS NULL THEN `cotizacion_id` ELSE NULL END) STORED"
      )
    }
    await addUnique('ordenes_compra', 'uq_orden_cotizacion_activa', ['cotizacion_orden_activa'])

    await addCheck('ordenes_compra', 'chk_ord_subtotal', '`subtotal` >= 0')
    await addCheck('ordenes_compra', 'chk_ord_impuestos', '`impuestos` >= 0')
    await addCheck('ordenes_compra', 'chk_ord_retenciones', '`retenciones` >= 0')
    await addCheck('ordenes_compra', 'chk_ord_total', '`total` >= 0')
    await addCheck(
      'ordenes_compra',
      'chk_ord_total_formula',
      '`total` = `subtotal` + `impuestos` - `retenciones`'
    )
    await addCheck('ordenes_compra', 'chk_ord_tipo_cambio', '`tipo_cambio_mxn` > 0')
    await addCheck('ordenes_compra', 'chk_ord_moneda', "`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1")

    await addCheck('orden_aprobaciones', 'chk_oa_nivel', '`nivel` > 0')

    await addCheck('conceptos_orden_compra', 'chk_co_cantidad', '`cantidad` >= 0')
    await addCheck('conceptos_orden_compra', 'chk_co_precio', '`precio_unitario` >= 0')
    await addCheck('conceptos_orden_compra', 'chk_co_impuestos', '`impuestos` >= 0')
    await addCheck('conceptos_orden_compra', 'chk_co_retenciones', '`retenciones` >= 0')
    await addCheck('conceptos_orden_compra', 'chk_co_total', '`total` >= 0')
    await addCheck(
      'conceptos_orden_compra',
      'chk_co_total_formula',
      '`total` = ROUND((`cantidad` * `precio_unitario`) + `impuestos` - `retenciones`, 4)'
    )
    await addCheck(
      'conceptos_orden_compra',
      'chk_concepto_orden_catalogo',
      "(`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL) OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)"
    )

    await addCheck(
      'conceptos_orden_impuestos',
      'chk_ci_codigo',
      'CHAR_LENGTH(TRIM(`codigo_impuesto`)) > 0'
    )
    await addCheck('conceptos_orden_impuestos', 'chk_ci_base', '`base` >= 0')
    await addCheck('conceptos_orden_impuestos', 'chk_ci_importe', '`importe` >= 0')
    await addCheck(
      'conceptos_orden_impuestos',
      'chk_ci_math',
      "(`tipo_factor` = 'tasa' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0 AND `importe` = ROUND(`base` * `tasa_cuota` / 100, 4)) OR (`tipo_factor` = 'cuota' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0 AND `importe` = ROUND(`base` * `tasa_cuota`, 4)) OR (`tipo_factor` = 'exento' AND `tasa_cuota` IS NULL AND `importe` = 0)"
    )

    for (const table of ['ordenes_compra', 'conceptos_orden_compra']) {
      if (!(await queryInterface.tableExists(table))) continue
      const [rows] = await sequelize.query(
        `SHOW COLUMNS FROM \`${table}\` WHERE Field = 'updated_at'`
      )
      if (rows.length > 0 && !String(rows[0].Extra).toLowerCase().includes('on update')) {
        await sequelize.query(withUpdatedAt(table))
      }
    }
  },

  async down() {
    // Fail-closed (ruling Task1): up() usa guards y puede omitir objetos preexistentes;
    // down() no puede probar propiedad → rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
