import { jwtVerify } from 'jose'
import { envs } from '../../config/env.mjs'

const jwtSecret = new TextEncoder().encode(envs.SECRET_JWT_KEY)

const sendUnauthenticated = (req, res, status, title, msg) => {
  const url = req.originalUrl || req.path || ''
  if (url.startsWith('/api/')) {
    return res.status(status).json({ error: 'AUTH_ERROR', message: msg })
  }
  return res.status(status).render('errorSesion', { codeError: status, title, errorMsg: msg })
}

const authenticate = async (req, res, next) => {
  const token = req.cookies.access_token
  let decoded = null

  req.session = { user: null }
  try {
    if (!token) {
      return sendUnauthenticated(
        req,
        res,
        403,
        '403 - token no proveeido',
        'No se ha iniciado sesion'
      )
    }
    // Verificamos token
    decoded = await verifyToken(token)
    if (!decoded) {
      return sendUnauthenticated(req, res, 401, '401 - Token Invalido', 'Error de autenticación')
    }
    req.session.user = decoded
    req.user = { ...decoded, idUsuario: decoded.id }
    req.userRole = decoded.userRole // Establece la propiedad req.userRole
    next()
  } catch {
    req.session.user = null
    return sendUnauthenticated(req, res, 401, '401 - Token Invalido', 'Error de autenticación')
  }
}

const verifyToken = async (token) => {
  try {
    const { payload } = await jwtVerify(token, jwtSecret, { algorithms: ['HS256'] })
    return { ...payload, userRole: payload.rol }
  } catch {
    return null
  }
}

export { authenticate }
