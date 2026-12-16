import env from 'dotenv'
import path from 'path'
import { versionAtLeast } from './nodeVersion.js'

const envPath = path.resolve(process.cwd(), '.env')

const validateNodeVersion = () => {
  const currentVersion = process.version
  const isDevelopment = process.env.NODE_ENV === 'development'

  if (isDevelopment && !versionAtLeast(currentVersion, '21.6.2')) {
    console.warn(
      '⚠️  Advertencia: Desarrollo requiere Node.js v21.6.2, pero se está usando',
      currentVersion
    )
    // throw new Error('Desarrollo requiere Node.js v21.6.2')
  }

  if (!isDevelopment && !versionAtLeast(currentVersion, '24.0.1')) {
    console.warn(
      '⚠️  Advertencia: Producción requiere Node.js v24.0.1, pero se está usando',
      currentVersion
    )
    // throw new Error('Producción requiere Node.js v24.0.1')
  }
}

// Configuración según el entorno
const getEnvironmentConfig = () => {
  const isDevelopment = process.env.NODE_ENV === 'development'

  return {
    nodeVersion: isDevelopment ? '21.6.2' : '24.0.1',
    pool: {
      max: isDevelopment ? 10 : 20,
      min: isDevelopment ? 0 : 2,
      acquire: isDevelopment ? 120000 : 300000,
      idle: isDevelopment ? 20000 : 60000
    }
  }
}

// En src/config/env.mjs
const loadEnvVars = () => {
  if (process.env.NODE_ENV === 'test') return

  const isPleskMode = process.env.PLESK_MODE === 'true'
  if (!isPleskMode) {
    env.config({ path: envPath })
    console.log('variables de desarrollo tomadas de archivo .env')
  } else {
    console.log('variables de entono del tomada del servidor:')
  }
  // Verificar variables críticas
}
// Cargar variables de entorno
loadEnvVars()

// este es un objeto que guarda nuestas variables de entorno para utilizarlas en nuestro proyecto
export const envs = {
  PORT: parseInt(process.env.PORT),
  MODE: process.env.NODE_ENV || 'development',
  CORS_ORIGINS: (
    process.env.CORS_ORIGINS ??
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3000,http://127.0.0.1:3000' : '')
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  DB_CONFIG: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Agregar configuración específica para Plesk
    ssl: process.env.DB_SSL_ENABLED === 'true' || false,
    pool: getEnvironmentConfig().pool
  },
  SECRET_JWT_KEY: process.env.SECRET_JWT_KEY,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
  CRON_JOB_VALIDACIONES_PROGRAMADAS: process.env.CRON_JOB_VALIDACIONES_PROGRAMADAS,

  // Evolution API
  EVOLUTION_API_URL: process.env.EVOLUTION_API_URL,
  EVOLUTION_API_KEY: process.env.EVOLUTION_API_KEY,
  EVOLUTION_INSTANCE: process.env.EVOLUTION_INSTANCE,
  EVOAI_AGENT_TOKEN: process.env.EVOAI_AGENT_TOKEN,

  // Ollama
  OLLAMA_URL: process.env.OLLAMA_URL,
  OLLAMA_MODEL: process.env.OLLAMA_MODEL,

  // Backend URL para webhook
  MY_BACKEND_URL: process.env.MY_BACKEND_URL,

  // Agregar validación
  validate() {
    // Validar versión de Node.js
    validateNodeVersion()
    // Validar que SECRET_JWT_KEY sea una clave HMAC real, no un JWT
    if (this.SECRET_JWT_KEY && this.SECRET_JWT_KEY.startsWith('eyJ')) {
      throw new Error(
        'SECRET_JWT_KEY parece ser un JWT, no una clave secreta. Genera una con crypto.randomBytes(64).toString("hex")'
      )
    }
    if (!this.SECRET_JWT_KEY || this.SECRET_JWT_KEY.length < 32) {
      throw new Error('SECRET_JWT_KEY debe tener al menos 32 caracteres')
    }
  }
}

// Validar variables requeridas
envs.validate()
