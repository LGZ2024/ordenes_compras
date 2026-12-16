import { getPermisosDeRol } from '../../modules/users/services/usuarios.service.js'

export function requireAnyPermission(nombres) {
  return async (req, res, next) => {
    if (!req.currentUser) {
      return res.status(401).json({ error: 'AUTH_ERROR', message: 'No autenticado' })
    }

    try {
      const permisos = await getPermisosDeRol(req.currentUser.rol_id)
      if (!nombres.some((nombre) => permisos.includes(nombre))) {
        return res.status(403).json({ error: 'ACCESO_DENEGADO', message: 'Permiso insuficiente' })
      }
      next()
    } catch (error) {
      next(error)
    }
  }
}
