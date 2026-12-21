// Asigna al rol admin (master) todo el catálogo de permisos del sistema.
// Úsalo tras agregar un módulo/acción nuevo: `npm run db:grant-admin` (idempotente).
import sequelize from '../src/db/db.js'
import {
  CATALOGO_PERMISOS,
  otorgarPermisosAdmin
} from '../src/shared/permisos/otorgarPermisosAdmin.js'

try {
  const otorgados = await otorgarPermisosAdmin()
  console.log(
    `Permisos master (admin): ${otorgados} nuevos asignados de ${CATALOGO_PERMISOS.length} en catálogo`
  )
} finally {
  await sequelize.close()
}
