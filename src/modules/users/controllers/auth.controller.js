import { login } from '../services/auth.service.js'
import { emitirTokenCsrf } from '../../../shared/middleware/csrf.js'
import { Usuario } from '../../../models/usuarios.js'
import { safeUsuario } from '../utils/safeUsuario.js'
import { envs } from '../../../config/env.mjs'

export const authController = {
  async login(req, res) {
    const { token, usuario, rolNombre } = await login(req.body)
    res.cookie('access_token', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: envs.MODE === 'production',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000
    })
    // Rotar CSRF al autenticar (evita fijación del token pre-login)
    res.cookie('csrf_token', emitirTokenCsrf(), {
      httpOnly: false,
      sameSite: 'strict',
      secure: envs.MODE === 'production',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000
    })
    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      rol: rolNombre,
      user: safeUsuario(usuario)
    })
  },

  async logout(req, res) {
    if (req.currentUser?.id) {
      await Usuario.increment('token_version', { where: { id: req.currentUser.id } })
    }
    res.clearCookie('access_token', { path: '/' })
    res.clearCookie('csrf_token', { path: '/' })
    return res.status(200).json({ message: 'Sesión cerrada' })
  }
}
