import { Usuario } from '../../models/usuarios.js'
import { Rol } from '../../models/roles.js'

const responderError = (req, res, status, code, message) => {
  const url = req.originalUrl || req.path || ''
  if (url.startsWith('/api/') || url === '/api' || typeof res.render !== 'function') {
    return res.status(status).json({ error: code, message })
  }
  return res.status(status).render('errorSesion', {
    codeError: status,
    title: `${status} - ${message}`,
    errorMsg: message
  })
}

export async function loadActiveUser(req, res, next) {
  if (!req.user?.id) {
    return responderError(req, res, 401, 'AUTH_ERROR', 'No autenticado')
  }

  try {
    const usuario = await Usuario.findByPk(req.user.id, {
      include: [{ model: Rol, as: 'rol' }]
    })
    if (!usuario || !usuario.activo || !usuario.rol?.activo) {
      return responderError(req, res, 403, 'ACCESO_DENEGADO', 'Usuario inactivo')
    }
    if ((req.user.tv ?? 0) !== (usuario.token_version ?? 0)) {
      return responderError(req, res, 401, 'AUTH_ERROR', 'Sesión cerrada')
    }
    req.currentUser = usuario
    req.userRole = usuario.rol.nombre
    next()
  } catch (error) {
    next(error)
  }
}
