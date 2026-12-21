import { Moneda } from '../../models/monedas.js'
import { UnidadMedida } from '../../models/unidades_medidas.js'
import { CondicionPago } from '../../models/condiciones_pago.js'
import { Rol } from '../../models/roles.js'
import { Permiso } from '../../models/permisos.js'
import { RolPermiso } from '../../models/rol_permisos.js'
import { Modulo } from '../../models/modulos.js'
import { Accion } from '../../models/acciones.js'
import { PermisoAccion } from '../../models/permiso_acciones.js'

const monedas = [
  ['MXN', 'Peso mexicano', 'MX$', 2],
  ['USD', 'Dolar estadounidense', '$', 2],
  ['EUR', 'Euro', '€', 2],
  ['CAD', 'Dolar canadiense', '$', 2]
]

const unidades = [
  ['PZ', 'pieza'],
  ['KG', 'kilogramo'],
  ['G', 'gramo'],
  ['LT', 'litro'],
  ['M', 'metro'],
  ['CAJ', 'caja'],
  ['TON', 'tonelada'],
  ['SV', 'servicio']
]

const condiciones = [
  ['Contado', 0],
  ['Crédito30', 30],
  ['Crédito60', 60],
  ['Crédito90', 90]
]

const permisosCatalogo = [
  'proveedores:gestionar',
  'productos:gestionar',
  'servicios:gestionar',
  'unidades_medida:gestionar',
  'almacenes:gestionar',
  'centros_costos:gestionar',
  'condiciones_pago:gestionar',
  'monedas:gestionar',
  'temporadas:gestionar',
  'regimenes:gestionar',
  'empresas:gestionar'
]

export async function up() {
  for (const [codigo, nombre, simbolo, decimales] of monedas) {
    await Moneda.findOrCreate({ where: { codigo }, defaults: { nombre, simbolo, decimales } })
  }

  for (const [codigo, nombre] of unidades) {
    await UnidadMedida.findOrCreate({ where: { codigo }, defaults: { nombre } })
  }

  for (const [nombre, dias_credito] of condiciones) {
    await CondicionPago.findOrCreate({ where: { nombre }, defaults: { dias_credito } })
  }

  const admin = await Rol.findOne({ where: { nombre: 'admin' } })
  if (!admin) {
    console.warn('⚠️  Rol admin no existe; se omiten permisos de catálogo')
    return
  }

  for (const nombre of permisosCatalogo) {
    const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
    await RolPermiso.findOrCreate({ where: { rol_id: admin.id, permiso_id: permiso.id } })

    // Catálogo administrable: cada permiso se vincula a su módulo con la acción gestionar
    const moduloNombre = nombre.split(':')[0]
    const [modulo] = await Modulo.findOrCreate({
      where: { nombre: moduloNombre },
      defaults: { descripcion: `Módulo ${moduloNombre}` }
    })
    const [gestionar] = await Accion.findOrCreate({ where: { nombre: 'gestionar' } })
    await PermisoAccion.findOrCreate({
      where: { permiso_id: permiso.id, modulo_id: modulo.id, accion_id: gestionar.id }
    })
  }
}

export async function down() {}
