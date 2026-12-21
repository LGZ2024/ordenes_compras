import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'
import { envs } from '../../../config/env.mjs'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'
import { UnauthorizedError } from '../../../shared/utils/CustomError.js'

const DUMMY_PASSWORD_HASH = '$2a$10$nzDEYuxuO1wQsE8wecCFDujNmjJp/KsoHr8k9RQBPr7oGFkyBRsBy'

const jwtSecret = new TextEncoder().encode(envs.SECRET_JWT_KEY)

export async function login({ user, password }) {
  const usuario = await Usuario.findOne({
    where: { usuario: user },
    include: [{ model: Rol, as: 'rol' }]
  })

  const invalid = new UnauthorizedError('Credenciales inválidas')
  // Siempre compara (hash real o dummy) para no filtrar existencia por timing (M5)
  const hash = usuario?.password || DUMMY_PASSWORD_HASH
  const validPassword = await bcrypt.compare(password, hash)
  if (!usuario || !usuario.activo || !usuario.rol?.activo || !validPassword) {
    throw invalid
  }

  const token = await new SignJWT({
    id: usuario.id,
    usuario: usuario.usuario,
    rol: usuario.rol.nombre,
    rol_id: usuario.rol_id,
    tv: usuario.token_version ?? 0
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(jwtSecret)

  return { token, usuario, rolNombre: usuario.rol.nombre }
}
