import { getPermisosDeRol } from '../../modules/users/services/usuarios.service.js'

export async function loadViewPermisos(req, res, next) {
  try {
    // rol fresco de DB (req.currentUser) si loadActiveUser corrió; JWT como fallback
    const rolId = req.currentUser?.rol_id ?? req.user?.rol_id
    req.viewPermisos = rolId ? await getPermisosDeRol(rolId) : []
    next()
  } catch (error) {
    next(error)
  }
}
