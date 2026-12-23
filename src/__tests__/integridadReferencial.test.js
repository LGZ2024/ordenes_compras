import { afterAll, describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

// Matriz FK verificada 2026-12-21 (migración 20261217120000):
// - Tablas hijas/detalle: CASCADE (sus filas mueren con el padre).
// - Todo lo demás (maestros y operativos: cotizaciones, órdenes, facturas, pagos,
//   recepciones, solicitudes, presupuestos, catálogos): RESTRICT — los padres se
//   desactivan con activo=false (soft-delete), nunca se borran en cascada porque
//   arrastrarían históricos (facturas, movimientos, existencias).
const TABLAS_HIJAS = new Set([
  'distribuciones_centro_costo',
  'solicitud_aprobaciones',
  'orden_aprobaciones',
  'factura_documentos',
  'orden_documentos',
  'pago_documentos',
  'aplicaciones_pago',
  'movimientos_presupuesto',
  'movimientos_inventario',
  'rol_permisos',
  'permiso_acciones',
  'usuario_empresas',
  'solicitudes_inventario_detalle',
  'historial_estados',
  'metodos_pago_claves_sat'
])

const esHija = (tabla) => tabla.startsWith('conceptos_') || TABLAS_HIJAS.has(tabla)

describeDb('integridad referencial (matriz FK)', () => {
  afterAll(async () => {
    await sequelize.close()
  })

  it('toda FK de tabla hija es CASCADE y toda FK operativa es RESTRICT', async () => {
    const [fks] = await sequelize.query(
      `SELECT TABLE_NAME AS tabla, REFERENCED_TABLE_NAME AS padre, DELETE_RULE AS regla
       FROM information_schema.REFERENTIAL_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE()
       ORDER BY TABLE_NAME, REFERENCED_TABLE_NAME`
    )
    expect(fks.length).toBeGreaterThan(50)
    const violaciones = fks.filter((fk) =>
      esHija(fk.tabla) ? fk.regla !== 'CASCADE' : fk.regla !== 'RESTRICT'
    )
    expect(violaciones).toEqual([])
  })
})
