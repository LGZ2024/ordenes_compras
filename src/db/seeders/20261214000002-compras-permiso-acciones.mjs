import { Accion } from '../../models/acciones.js'
import { Modulo } from '../../models/modulos.js'
import { Permiso } from '../../models/permisos.js'
import { PermisoAccion } from '../../models/permiso_acciones.js'

const mapeos = [
  ['solicitudes:gestionar', 'solicitudes', 'gestionar', 'Gestión de solicitudes de compra'],
  ['solicitudes:aprobar', 'solicitudes', 'aprobar', 'Aprobación de solicitudes de compra'],
  ['cotizaciones:gestionar', 'cotizaciones', 'gestionar', 'Gestión de cotizaciones'],
  ['cotizaciones:seleccionar', 'cotizaciones', 'seleccionar', 'Selección de cotizaciones'],
  ['presupuestos:gestionar', 'presupuestos', 'gestionar', 'Gestión de presupuestos'],
  ['ordenes:gestionar', 'ordenes', 'gestionar', 'Gestión de órdenes de compra'],
  ['ordenes:aprobar', 'ordenes', 'aprobar', 'Aprobación de órdenes de compra'],
  ['recepciones:gestionar', 'recepciones', 'gestionar', 'Gestión de recepciones']
]

export async function up() {
  for (const [permisoNombre, moduloNombre, accionNombre, descripcion] of mapeos) {
    const [permiso] = await Permiso.findOrCreate({
      where: { nombre: permisoNombre },
      defaults: { descripcion }
    })
    const [modulo] = await Modulo.findOrCreate({
      where: { nombre: moduloNombre },
      defaults: { descripcion: `Módulo de ${moduloNombre}` }
    })
    const [accion] = await Accion.findOrCreate({ where: { nombre: accionNombre } })
    await PermisoAccion.findOrCreate({
      where: { permiso_id: permiso.id, modulo_id: modulo.id, accion_id: accion.id }
    })
  }
}

export async function down() {}
