module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize

    const addFk = async (table, column, refTable, refColumn, constraint) => {
      const [fks] = await sequelize.query(
        `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${constraint}'`
      )
      if (fks.length === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${constraint}\` FOREIGN KEY (\`${column}\`) REFERENCES \`${refTable}\` (\`${refColumn}\`)`
        )
        console.log(`FK ${constraint} agregada`)
      }
    }
    await addFk('facturas_proveedor', 'empresa_id', 'empresas', 'id', 'fk_facturas_empresa')
    await addFk('facturas_proveedor', 'proveedor_id', 'proveedores', 'id', 'fk_facturas_proveedor')
    await addFk(
      'facturas_proveedor',
      'condicion_pago_id',
      'condiciones_pago',
      'id',
      'fk_facturas_condicion_pago'
    )
    await addFk('solicitudes_compra', 'moneda', 'monedas', 'codigo', 'fk_solicitudes_moneda')

    for (const tipo of ['fisica', 'moral']) {
      await sequelize.query(
        "INSERT IGNORE INTO `regimenes_fiscales` (`codigo`, `nombre`, `tipo_persona`, `activo`, `created_at`, `updated_at`) VALUES ('626', 'Régimen Simplificado de Confianza', ?, 1, NOW(), NOW())",
        { replacements: [tipo] }
      )
    }

    // CASCADE reparadora: FKs de tablas hijas quedaron RESTRICT porque onDelete iba
    // dentro de references:{} en los createTable originales (Sequelize lo ignora).
    const [fks] = await sequelize.query(
      `SELECT rc.CONSTRAINT_NAME AS name, kcu.TABLE_NAME AS tabla,
              kcu.COLUMN_NAME AS columna, kcu.REFERENCED_TABLE_NAME AS refTabla,
              kcu.REFERENCED_COLUMN_NAME AS refColumna, kcu.ORDINAL_POSITION AS pos
       FROM information_schema.REFERENTIAL_CONSTRAINTS rc
       JOIN information_schema.KEY_COLUMN_USAGE kcu
         ON kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
        AND kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME
        AND kcu.TABLE_NAME = rc.TABLE_NAME
       WHERE rc.CONSTRAINT_SCHEMA = DATABASE() AND rc.DELETE_RULE = 'RESTRICT'
         AND (rc.TABLE_NAME LIKE 'conceptos\\_%'
              OR rc.TABLE_NAME IN ('distribuciones_centro_costo', 'solicitud_aprobaciones',
                'orden_aprobaciones', 'factura_documentos', 'orden_documentos', 'pago_documentos',
                'aplicaciones_pago', 'movimientos_presupuesto', 'movimientos_inventario',
                'rol_permisos', 'permiso_acciones', 'usuario_empresas',
                'solicitudes_inventario_detalle', 'historial_estados'))
       ORDER BY rc.TABLE_NAME, rc.CONSTRAINT_NAME, kcu.ORDINAL_POSITION`
    )
    const porConstraint = new Map()
    for (const fila of fks) {
      if (!porConstraint.has(fila.name))
        porConstraint.set(fila.name, { ...fila, columnas: [], refColumnas: [] })
      const grupo = porConstraint.get(fila.name)
      grupo.columnas.push(fila.columna)
      grupo.refColumnas.push(fila.refColumna)
    }
    for (const grupo of porConstraint.values()) {
      await sequelize.query(`ALTER TABLE \`${grupo.tabla}\` DROP FOREIGN KEY \`${grupo.name}\``)
      await sequelize.query(
        `ALTER TABLE \`${grupo.tabla}\` ADD CONSTRAINT \`${grupo.name}\` FOREIGN KEY (${grupo.columnas.map((c) => `\`${c}\``).join(', ')}) REFERENCES \`${grupo.refTabla}\` (${grupo.refColumnas.map((c) => `\`${c}\``).join(', ')}) ON DELETE CASCADE`
      )
      console.log(`FK ${grupo.name} (${grupo.tabla}) -> CASCADE`)
    }
  },

  async down() {
    throw new Error(
      'Rollback manual requerido: esta migracion omite objetos preexistentes y no puede probar propiedad; revierta solo los objetos que creo, sin borrar datos ajenos'
    )
  }
}
