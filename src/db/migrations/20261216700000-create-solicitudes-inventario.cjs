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
    const constraintExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      return Number(rows[0].n) > 0
    }
    const addUnique = async (table, name, fields) => {
      if (!(await queryInterface.tableExists(table))) return
      if (await constraintExists(table, name)) return
      await queryInterface.addConstraint(table, { fields, type: 'unique', name })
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
    const fk = (model, onDelete) => ({
      references: { model, key: 'id' },
      ...(onDelete ? { onDelete } : {})
    })

    const createdHeader = await ensure('solicitudes_inventario', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      folio: { type: DataTypes.STRING(30), allowNull: false },
      empresa_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('empresas') },
      tipo: { type: DataTypes.ENUM('consumo_interno', 'traspaso'), allowNull: false },
      almacen_origen_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('almacenes') },
      almacen_destino_id: { type: DataTypes.INTEGER, allowNull: true, ...fk('almacenes') },
      centro_costo_id: { type: DataTypes.INTEGER, allowNull: true, ...fk('centros_costos') },
      solicitante_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('usuarios') },
      fecha_solicitud: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      estado: {
        type: DataTypes.ENUM(
          'pendiente_aprobacion',
          'aprobada',
          'rechazada',
          'en_transito',
          'completada',
          'completada_parcial',
          'cancelada'
        ),
        allowNull: false,
        defaultValue: 'pendiente_aprobacion'
      },
      decidido_por: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') },
      fecha_decision: { type: DataTypes.DATE, allowNull: true },
      motivo_rechazo: { type: DataTypes.TEXT, allowNull: true },
      despachado_por: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') },
      fecha_despacho: { type: DataTypes.DATE, allowNull: true },
      recibido_por: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') },
      fecha_recepcion: { type: DataTypes.DATE, allowNull: true },
      motivo_cancelacion: { type: DataTypes.TEXT, allowNull: true },
      comentario: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      created_by: { type: DataTypes.INTEGER, allowNull: false, ...fk('usuarios') },
      updated_by: { type: DataTypes.INTEGER, allowNull: true, ...fk('usuarios') }
    })

    const createdDetalle = await ensure('solicitudes_inventario_detalle', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      solicitud_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        ...fk('solicitudes_inventario', 'CASCADE')
      },
      producto_id: { type: DataTypes.INTEGER, allowNull: false, ...fk('productos') },
      cantidad_solicitada: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
      descripcion: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    })

    if (createdHeader) await sequelize.query(withUpdatedAt('solicitudes_inventario'))
    if (createdDetalle) await sequelize.query(withUpdatedAt('solicitudes_inventario_detalle'))

    await addUnique('solicitudes_inventario', 'uq_solicitud_inventario_folio', [
      'empresa_id',
      'folio'
    ])
    await addIndex('solicitudes_inventario', 'idx_solicitud_inventario_estado', [
      'empresa_id',
      'estado'
    ])
    await addCheck(
      'solicitudes_inventario',
      'chk_si_tipo_centro_destino',
      "(`tipo` = 'consumo_interno' AND `almacen_destino_id` IS NULL AND `centro_costo_id` IS NOT NULL) OR (`tipo` = 'traspaso' AND `almacen_destino_id` IS NOT NULL AND `almacen_destino_id` <> `almacen_origen_id` AND `centro_costo_id` IS NULL)"
    )
    await addIndex('solicitudes_inventario_detalle', 'idx_solicitud_inventario_detalle_solicitud', [
      'solicitud_id'
    ])
    await addCheck(
      'solicitudes_inventario_detalle',
      'chk_sid_cantidad',
      '`cantidad_solicitada` > 0'
    )

    // FK movimiento -> detalle (columna creada en MVP, tabla detalle recién existe)
    if (
      (await queryInterface.tableExists('movimientos_inventario')) &&
      !(await constraintExists('movimientos_inventario', 'fk_movinv_solicitud_detalle'))
    ) {
      await queryInterface.addConstraint('movimientos_inventario', {
        fields: ['solicitud_inventario_detalle_id'],
        type: 'foreign key',
        name: 'fk_movinv_solicitud_detalle',
        references: { table: 'solicitudes_inventario_detalle', fields: ['id'] }
      })
    }
  },

  async down() {
    // Fail-closed (patron del proyecto): rollback manual, nunca DROP ciego.
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
