import { afterAll, describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const MIGRACIONES = [
  '20261217000000-add-flujo-solicitudes.cjs',
  '20261217010000-create-conceptos-solicitud-impuestos.cjs',
  '20261217020000-create-temporadas.cjs',
  '20261217030000-add-condicion-pago-solicitudes.cjs',
  '20261217040000-add-moneda-solicitudes-y-tipo-cambio-monedas.cjs',
  '20261217050000-moneda-4-decimales.cjs',
  '20261217060000-add-regimen-anexo-proveedores.cjs',
  '20261217070000-create-regimenes-fiscales.cjs',
  '20261217080000-add-regimen-empresas-facturas.cjs',
  '20261217090000-drop-justificacion-solicitudes.cjs',
  '20261217100000-add-grupo-presupuestos.cjs',
  '20261217110000-fix-check-cuota-impuestos.cjs',
  '20261217120000-fks-facturas-resico-cascade.cjs',
  '20261217130000-add-token-version-usuarios.cjs',
  '20261217140000-add-decimales-moneda-operaciones.cjs',
  '20261217150000-globalizar-productos-servicios.cjs',
  '20261217160000-add-permiso-empresas.cjs',
  '20261217170000-tipos-ajuste-merma-solicitudes.cjs'
]

describeDb('migraciones dic-2026 idempotentes', () => {
  afterAll(async () => {
    await sequelize.close()
  })

  it('todas las migraciones 20261217* pueden ejecutarse dos veces sin error', async () => {
    setupAssociations()
    const qi = sequelize.getQueryInterface()
    for (const archivo of MIGRACIONES) {
      const modulo = await import(`../db/migrations/${archivo}`)
      const migracion = modulo.default || modulo
      await migracion.up(qi)
      await migracion.up(qi)
      expect(typeof migracion.up).toBe('function')
    }
  }, 300000)
})
