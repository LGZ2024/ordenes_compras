import { login } from '../services/auth.service.js'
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
    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      rol: rolNombre,
      user: safeUsuario(usuario)
    })
  },

  async logout(req, res) {
    res.clearCookie('access_token', { path: '/' })
    return res.status(200).json({ message: 'Sesión cerrada' })
  }
}
