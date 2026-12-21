import { envs } from '../src/config/env.mjs'

const required = [
  ['DB_HOST', envs.DB_CONFIG.host],
  ['DB_USER', envs.DB_CONFIG.user],
  ['DB_NAME', envs.DB_CONFIG.database],
  ['PORT', envs.PORT],
  ['SECRET_JWT_KEY', envs.SECRET_JWT_KEY]
]
const missing = required.filter(
  ([, value]) => value === undefined || value === null || value === ''
)
// Password vacío solo es válido contra MySQL local sin password (dev); en remoto/prod es requerido
const hostLocal = ['localhost', '127.0.0.1', '::1'].includes(envs.DB_CONFIG.host)
if (!envs.DB_CONFIG.password && !hostLocal) {
  missing.push(['DB_PASSWORD', envs.DB_CONFIG.password])
}

if (missing.length) {
  console.error(`Configuración requerida ausente: ${missing.map(([key]) => key).join(', ')}`)
  process.exitCode = 1
} else if (!Number.isInteger(envs.PORT) || envs.PORT < 1 || envs.PORT > 65535) {
  console.error('PORT debe ser entero entre 1 y 65535')
  process.exitCode = 1
} else {
  console.log(`Configuración válida para ${envs.MODE}`)
}
