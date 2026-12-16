import { Rol } from '../../models/roles.js'
import { Permiso } from '../../models/permisos.js'
import { RolPermiso } from '../../models/rol_permisos.js'

const permisoRecepciones = 'recepciones:gestionar'

export async function up() {
  const admin = await Rol.findOne({ where: { nombre: 'admin' } })
  if (!admin) {
    console.warn('⚠️  Rol admin no existe; se omiten permisos de recepciones')
    return
  }

  const [permiso] = await Permiso.findOrCreate({
    where: { nombre: permisoRecepciones },
    defaults: { descripcion: 'Gestionar recepciones' }
  })
  await RolPermiso.findOrCreate({ where: { rol_id: admin.id, permiso_id: permiso.id } })
}

export async function down() {}
