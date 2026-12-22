import sequelize from '../../db/db.js'
import { Rol } from '../../models/roles.js'
import { Permiso } from '../../models/permisos.js'
import { Modulo } from '../../models/modulos.js'
import { Accion } from '../../models/acciones.js'
import { RolPermiso } from '../../models/rol_permisos.js'
import { PermisoAccion } from '../../models/permiso_acciones.js'

// Catálogo único de permisos del sistema (módulo:acción).
// Al agregar un módulo nuevo: registrar aquí su permiso (con su test guardián
// en permisosCatalogo.test.js) y correr `npm run db:grant-admin` o re-sembrar.
export const CATALOGO_PERMISOS = [
  { permiso: 'usuarios:gestionar', descripcion: 'Gestionar usuarios' },
  { permiso: 'roles:gestionar', descripcion: 'Gestionar roles' },
  { permiso: 'permisos:gestionar', descripcion: 'Gestionar permisos' },
  { permiso: 'empresas:gestionar', descripcion: 'Gestionar empresas' },
  { permiso: 'proveedores:gestionar', descripcion: 'Gestionar proveedores' },
  { permiso: 'productos:gestionar', descripcion: 'Gestionar productos' },
  { permiso: 'servicios:gestionar', descripcion: 'Gestionar servicios' },
  { permiso: 'unidades_medida:gestionar', descripcion: 'Gestionar unidades de medida' },
  { permiso: 'almacenes:gestionar', descripcion: 'Gestionar almacenes' },
  { permiso: 'centros_costos:gestionar', descripcion: 'Gestionar centros de costo' },
  { permiso: 'condiciones_pago:gestionar', descripcion: 'Gestionar condiciones de pago' },
  { permiso: 'metodos_pago:gestionar', descripcion: 'Gestionar métodos de pago' },
  { permiso: 'monedas:gestionar', descripcion: 'Gestionar monedas' },
  { permiso: 'temporadas:gestionar', descripcion: 'Gestionar temporadas' },
  { permiso: 'regimenes:gestionar', descripcion: 'Gestionar regímenes fiscales' },
  { permiso: 'solicitudes:gestionar', descripcion: 'Gestionar solicitudes de compra' },
  { permiso: 'solicitudes:aprobar', descripcion: 'Aprobar solicitudes de compra' },
  { permiso: 'cotizaciones:gestionar', descripcion: 'Gestionar cotizaciones' },
  { permiso: 'cotizaciones:seleccionar', descripcion: 'Seleccionar cotización' },
  { permiso: 'presupuestos:gestionar', descripcion: 'Gestionar presupuestos' },
  { permiso: 'ordenes:gestionar', descripcion: 'Gestionar órdenes de compra' },
  { permiso: 'ordenes:aprobar', descripcion: 'Aprobar órdenes de compra' },
  { permiso: 'recepciones:gestionar', descripcion: 'Gestionar recepciones' },
  { permiso: 'facturas:gestionar', descripcion: 'Gestionar facturas' },
  { permiso: 'facturas:aprobar', descripcion: 'Aprobar facturas' },
  { permiso: 'inventario:gestionar', descripcion: 'Gestionar inventario' },
  { permiso: 'inventario:solicitar', descripcion: 'Solicitar inventario' },
  { permiso: 'pagos:gestionar', descripcion: 'Gestionar pagos' }
]

// Otorga al rol admin (rol master) todos los permisos del catálogo.
// Idempotente: seguro de re-ejecutar tras agregar módulos. Devuelve cuántos permisos
// nuevos se asignaron al rol en esta corrida.
export async function otorgarPermisosAdmin() {
  const admin = await Rol.findOne({ where: { nombre: 'admin' } })
  if (!admin) {
    console.warn('Rol admin no existe; se omiten permisos master')
    return 0
  }
  let otorgados = 0
  await sequelize.transaction(async (transaction) => {
    for (const { permiso: nombre, descripcion } of CATALOGO_PERMISOS) {
      const [moduloNombre, accionNombre] = nombre.split(':')
      const [modulo] = await Modulo.findOrCreate({
        where: { nombre: moduloNombre },
        defaults: { descripcion: `Módulo ${moduloNombre}` },
        transaction
      })
      const [accion] = await Accion.findOrCreate({
        where: { nombre: accionNombre },
        transaction
      })
      const [permiso] = await Permiso.findOrCreate({
        where: { nombre },
        defaults: { descripcion },
        transaction
      })
      await PermisoAccion.findOrCreate({
        where: { permiso_id: permiso.id, modulo_id: modulo.id, accion_id: accion.id },
        transaction
      })
      const [, creado] = await RolPermiso.findOrCreate({
        where: { rol_id: admin.id, permiso_id: permiso.id },
        transaction
      })
      if (creado) otorgados += 1
    }
  })
  return otorgados
}
