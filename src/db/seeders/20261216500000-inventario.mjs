import { Rol } from '../../models/roles.js'
import { Permiso } from '../../models/permisos.js'
import { RolPermiso } from '../../models/rol_permisos.js'

const permisoInventario = 'inventario:gestionar'

export async function up() {
  const admin = await Rol.findOne({ where: { nombre: 'admin' } })
  if (!admin) {
    console.warn('⚠️  Rol admin no existe; se omite permiso de inventario')
    return
  }

  const [permiso] = await Permiso.findOrCreate({
    where: { nombre: permisoInventario },
    defaults: { descripcion: 'Gestionar inventario (existencias, movimientos y ajustes)' }
  })
  await RolPermiso.findOrCreate({ where: { rol_id: admin.id, permiso_id: permiso.id } })
}

export async function down() {}
