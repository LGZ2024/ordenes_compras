const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize

    const checkConstraintExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT 1 FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND CONSTRAINT_NAME = '${name}'`
      )
      return rows.length > 0
    }

    const checkIndexExists = async (table, name) => {
      const [rows] = await sequelize.query(
        `SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = '${table}' AND index_name = '${name}'`
      )
      return rows.length > 0
    }

    await queryInterface.createTable(
      'facturas_proveedor',
      {
        id: {
          type: DataTypes.UUID,
          primaryKey: true,
          defaultValue: DataTypes.UUIDV4
        },
        empresa_id: {
          type: DataTypes.INTEGER,
          allowNull: false
        },
        proveedor_id: {
          type: DataTypes.INTEGER,
          allowNull: false
        },
        serie: {
          type: DataTypes.STRING(20),
          allowNull: false
        },
        folio: {
          type: DataTypes.STRING(20),
          allowNull: false
        },
        uuid_cfdi: {
          type: DataTypes.STRING(36),
          allowNull: true
        },
        estado: {
          type: DataTypes.ENUM(
            'borrador',
            'pendiente_revision',
            'aprobada',
            'rechazada',
            'cancelada'
          ),
          allowNull: false,
          defaultValue: 'borrador'
        },
        fecha_emision: {
          type: DataTypes.DATEONLY,
          allowNull: false
        },
        fecha_vencimiento: {
          type: DataTypes.DATEONLY,
          allowNull: false
        },
        subtotal: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false,
          defaultValue: 0
        },
        impuestos: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false,
          defaultValue: 0
        },
        retenciones: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false,
          defaultValue: 0
        },
        total: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        condicion_pago_id: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        emision_tipo: {
          type: DataTypes.ENUM('normal', 'reimpresa', 'correccion'),
          allowNull: false,
          defaultValue: 'normal'
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        }
      },
      {
        indexes: [
          {
            fields: ['empresa_id', 'proveedor_id', 'serie', 'folio'],
            unique: true,
            name: 'uq_facturas_empresa_proveedor_serie_folio'
          }
        ]
      }
    )

    await queryInterface.createTable(
      'conceptos_factura',
      {
        id: {
          type: DataTypes.UUID,
          primaryKey: true,
          defaultValue: DataTypes.UUIDV4,
          collate: 'utf8mb4_bin'
        },
        factura_id: {
          type: DataTypes.UUID,
          allowNull: false,
          collate: 'utf8mb4_bin'
        },
        concepto_orden_id: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        cantidad: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        precio_unitario: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        impuestos: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false,
          defaultValue: 0
        },
        base: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        importe: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        traslado: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        retencion: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        impuesto_id: {
          type: DataTypes.UUID,
          allowNull: true
        },
        concepto_orden_impuesto_id: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        }
      },
      {
        indexes: [{ fields: ['factura_id'], name: 'idx_conceptos_factura_factura' }]
      }
    )

    await queryInterface.createTable(
      'conceptos_factura_impuestos',
      {
        id: {
          type: DataTypes.UUID,
          primaryKey: true,
          defaultValue: DataTypes.UUIDV4
        },
        concepto_factura_id: {
          type: DataTypes.UUID,
          allowNull: false
        },
        concepto_orden_impuesto_id: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        tipo_impuesto: {
          type: DataTypes.STRING(50),
          allowNull: false
        },
        tasa_o_cuota: {
          type: DataTypes.DECIMAL(10, 4),
          allowNull: false
        },
        importe: {
          type: DataTypes.DECIMAL(14, 4),
          allowNull: false
        },
        exento: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW
        }
      },
      {
        indexes: [
          {
            fields: ['concepto_factura_id', 'tipo_impuesto'],
            unique: true,
            name: 'uq_concepto_factura_tipo_impuesto'
          }
        ]
      }
    )

    if (!(await checkConstraintExists('facturas_proveedor', 'chk_facturas_fecha_vencimiento'))) {
      await sequelize.query(
        `ALTER TABLE \`facturas_proveedor\` ADD CONSTRAINT chk_facturas_fecha_vencimiento CHECK (\`fecha_vencimiento\` >= \`fecha_emision\`)`
      )
    }

    if (!(await checkConstraintExists('conceptos_factura', 'chk_conceptos_factura_total_linea'))) {
      await sequelize.query(
        `ALTER TABLE \`conceptos_factura\` ADD CONSTRAINT chk_conceptos_factura_total_linea CHECK (\`importe\` = ROUND((\`cantidad\` * \`precio_unitario\`) + \`impuestos\` - \`retencion\`, 4))`
      )
    }

    if (
      !(await checkIndexExists('facturas_proveedor', 'uq_facturas_empresa_proveedor_serie_folio'))
    ) {
      await sequelize.query(
        `CREATE UNIQUE INDEX uq_facturas_empresa_proveedor_serie_folio ON \`facturas_proveedor\` (\`empresa_id\`, \`proveedor_id\`, \`serie\`, \`folio\`)`
      )
    }

    if (
      !(await checkIndexExists('conceptos_factura_impuestos', 'uq_concepto_factura_tipo_impuesto'))
    ) {
      await sequelize.query(
        `CREATE UNIQUE INDEX uq_concepto_factura_tipo_impuesto ON \`conceptos_factura_impuestos\` (\`concepto_factura_id\`, \`tipo_impuesto\`)`
      )
    }

    await sequelize.query(
      `ALTER TABLE \`conceptos_factura\` ADD CONSTRAINT fk_conceptos_factura_factura FOREIGN KEY (factura_id) REFERENCES \`facturas_proveedor\` (id)`
    )

    await sequelize.query(
      `ALTER TABLE \`conceptos_factura\` ADD CONSTRAINT fk_conceptos_factura_concepto_orden FOREIGN KEY (concepto_orden_id) REFERENCES \`conceptos_orden_compra\` (id)`
    )

    await sequelize.query(
      `ALTER TABLE \`conceptos_factura_impuestos\` ADD CONSTRAINT fk_conceptos_factura_impuestos_factura FOREIGN KEY (concepto_factura_id) REFERENCES \`conceptos_factura\` (id)`
    )
  },

  async down() {
    throw new Error('Migration down not supported')
  }
}
