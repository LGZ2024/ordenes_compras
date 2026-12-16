import { describe, expect, it } from '@jest/globals'
import { Moneda } from '../models/monedas.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { CondicionPago } from '../models/condiciones_pago.js'
import { Rol } from '../models/roles.js'
import { RolPermiso } from '../models/rol_permisos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('catalogs seeders', () => {
  it('seeds catalogs idempotently', async () => {
    const { up: upCatalogs } = await import('../db/seeders/20261209000000-catalogs.mjs')

    await upCatalogs()
    const monedas = await Moneda.count()
    const unidades = await UnidadMedida.count()
    const condiciones = await CondicionPago.count()
    await upCatalogs()

    expect(await Moneda.count()).toBe(monedas)
    expect(await UnidadMedida.count()).toBe(unidades)
    expect(await CondicionPago.count()).toBe(condiciones)
    expect(monedas).toBeGreaterThanOrEqual(4)
    expect(unidades).toBeGreaterThanOrEqual(8)
    expect(condiciones).toBeGreaterThanOrEqual(4)
  })

  it('admin role includes purchase permissions and action mappings', async () => {
    const { up: upUsers } = await import('../db/seeders/20261208000000-users-rbac.mjs')
    const { up: upCatalogs } = await import('../db/seeders/20261209000000-catalogs.mjs')
    const { up: upSolicitudes } = await import('../db/seeders/20261209000003-solicitudes.mjs')
    const { up: upCotizaciones } = await import('../db/seeders/20261210000000-cotizaciones.mjs')
    const { up: upOrdenes } = await import('../db/seeders/20261211000000-ordenes.mjs')
    const { up: upRecepciones } = await import('../db/seeders/20261211000001-recepciones.mjs')
    const { up: upPermisoAccionesCompras } =
      await import('../db/seeders/20261214000002-compras-permiso-acciones.mjs')

    await upUsers()
    await upCatalogs()
    await upSolicitudes()
    await upCotizaciones()
    await upOrdenes()
    await upRecepciones()
    await upPermisoAccionesCompras()

    const admin = await Rol.findOne({ where: { nombre: 'admin' } })
    expect(admin).toBeTruthy()
    expect(await RolPermiso.count({ where: { rol_id: admin.id } })).toBeGreaterThanOrEqual(19)

    const { Permiso } = await import('../models/permisos.js')
    const { Modulo } = await import('../models/modulos.js')
    const { Accion } = await import('../models/acciones.js')
    const { PermisoAccion } = await import('../models/permiso_acciones.js')
    const asociaciones = [
      ['solicitudes:gestionar', 'solicitudes', 'gestionar'],
      ['solicitudes:aprobar', 'solicitudes', 'aprobar'],
      ['cotizaciones:gestionar', 'cotizaciones', 'gestionar'],
      ['cotizaciones:seleccionar', 'cotizaciones', 'seleccionar'],
      ['presupuestos:gestionar', 'presupuestos', 'gestionar'],
      ['ordenes:gestionar', 'ordenes', 'gestionar'],
      ['ordenes:aprobar', 'ordenes', 'aprobar'],
      ['recepciones:gestionar', 'recepciones', 'gestionar']
    ]
    for (const nombre of [
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar',
      'presupuestos:gestionar',
      'ordenes:gestionar',
      'ordenes:aprobar',
      'recepciones:gestionar'
    ]) {
      const permiso = await Permiso.findOne({ where: { nombre } })
      expect(permiso).toBeTruthy()
      expect(await RolPermiso.count({ where: { rol_id: admin.id, permiso_id: permiso.id } })).toBe(
        1
      )
    }
    for (const [permisoNombre, moduloNombre, accionNombre] of asociaciones) {
      const permiso = await Permiso.findOne({ where: { nombre: permisoNombre } })
      const modulo = await Modulo.findOne({ where: { nombre: moduloNombre } })
      const accion = await Accion.findOne({ where: { nombre: accionNombre } })
      expect(
        await PermisoAccion.count({
          where: { permiso_id: permiso.id, modulo_id: modulo.id, accion_id: accion.id }
        })
      ).toBe(1)
    }
  })

  it('links every catalog permission to its module and gestionar action', async () => {
    const { up: upUsers } = await import('../db/seeders/20261208000000-users-rbac.mjs')
    const { up: upCatalogs } = await import('../db/seeders/20261209000000-catalogs.mjs')

    await upUsers()
    await upCatalogs()

    const { PermisoAccion } = await import('../models/permiso_acciones.js')
    const { Permiso } = await import('../models/permisos.js')
    const catalogNames = [
      'proveedores:gestionar',
      'productos:gestionar',
      'servicios:gestionar',
      'unidades_medida:gestionar',
      'almacenes:gestionar',
      'centros_costos:gestionar',
      'condiciones_pago:gestionar',
      'monedas:gestionar'
    ]
    for (const nombre of catalogNames) {
      const permiso = await Permiso.findOne({ where: { nombre } })
      expect(permiso).toBeTruthy()
      const links = await PermisoAccion.count({ where: { permiso_id: permiso.id } })
      expect(links).toBeGreaterThanOrEqual(1)
    }
  })
})
