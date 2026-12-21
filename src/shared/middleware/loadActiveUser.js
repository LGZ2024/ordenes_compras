import { Usuario } from '../../models/usuarios.js'
import { Rol } from '../../models/roles.js'

export async function loadActiveUser(req, res, next) {
  if (!req.user?.id) {
    return res.status(401).json({ error: 'AUTH_ERROR', message: 'No autenticado' })
  }

  try {
    const usuario = await Usuario.findByPk(req.user.id, {
      include: [{ model: Rol, as: 'rol' }]
    })
    if (!usuario || !usuario.activo || !usuario.rol?.activo) {
      return res.status(403).json({ error: 'ACCESO_DENEGADO', message: 'Usuario inactivo' })
    }
    if ((req.user.tv ?? 0) !== (usuario.token_version ?? 0)) {
      return res.status(401).json({ error: 'AUTH_ERROR', message: 'Sesión cerrada' })
    }
    req.currentUser = usuario
    req.userRole = usuario.rol.nombre
    next()
  } catch (error) {
    next(error)
  }
}
