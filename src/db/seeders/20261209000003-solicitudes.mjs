import { Rol } from '../../models/roles.js'
import { Permiso } from '../../models/permisos.js'
import { RolPermiso } from '../../models/rol_permisos.js'

const permisosSolicitudes = ['solicitudes:gestionar', 'solicitudes:aprobar']

export async function up() {
  const admin = await Rol.findOne({ where: { nombre: 'admin' } })
  if (!admin) {
    console.warn('⚠️  Rol admin no existe; se omiten permisos de solicitudes')
    return
  }

  for (const nombre of permisosSolicitudes) {
    const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
    await RolPermiso.findOrCreate({ where: { rol_id: admin.id, permiso_id: permiso.id } })
  }
}

export async function down() {}
