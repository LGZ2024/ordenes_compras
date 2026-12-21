import { envs } from '../src/config/env.mjs'

const required = [
  ['DB_HOST', envs.DB_CONFIG.host],
  ['DB_USER', envs.DB_CONFIG.user],
  ['DB_PASSWORD', envs.DB_CONFIG.password],
  ['DB_NAME', envs.DB_CONFIG.database],
  ['PORT', envs.PORT],
  ['SECRET_JWT_KEY', envs.SECRET_JWT_KEY]
]
const missing = required.filter(
  ([, value]) => value === undefined || value === null || value === ''
)

if (missing.length) {
  console.error(`Configuración requerida ausente: ${missing.map(([key]) => key).join(', ')}`)
  process.exitCode = 1
} else if (!Number.isInteger(envs.PORT) || envs.PORT < 1 || envs.PORT > 65535) {
  console.error('PORT debe ser entero entre 1 y 65535')
  process.exitCode = 1
} else {
  console.log(`Configuración válida para ${envs.MODE}`)
}
