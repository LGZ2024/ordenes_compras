import { otorgarPermisosAdmin } from '../../shared/permisos/otorgarPermisosAdmin.js'

export async function up() {
  const otorgados = await otorgarPermisosAdmin()
  console.log(`Permisos master (admin): ${otorgados} nuevos asignados`)
}
