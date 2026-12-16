import { Permiso } from '../../models/permisos.js'
import { Rol } from '../../models/roles.js'

export function requirePermission(nombre) {
  return async (req, res, next) => {
    if (!req.currentUser) {
      return res.status(401).json({ error: 'AUTH_ERROR', message: 'No autenticado' })
    }

    try {
      const permiso = await Permiso.findOne({
        where: { nombre },
        include: [
          {
            model: Rol,
            as: 'roles',
            where: { id: req.currentUser.rol_id },
            through: { attributes: [] },
            required: true
          }
        ]
      })
      if (!permiso) {
        return res.status(403).json({ error: 'ACCESO_DENEGADO', message: 'Permiso insuficiente' })
      }
      next()
    } catch (error) {
      next(error)
    }
  }
}
