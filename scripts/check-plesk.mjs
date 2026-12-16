import { access } from 'node:fs/promises'
import { envs } from '../src/config/env.mjs'

if (process.env.PLESK_MODE !== 'true') {
  throw new Error('Ejecuta verify:plesk con PLESK_MODE=true')
}

if (!envs.DB_CONFIG.host || !envs.DB_CONFIG.user || !envs.DB_CONFIG.database) {
  throw new Error('Faltan DB_HOST, DB_USER o DB_NAME para Plesk')
}

await access(new URL('../dist/bundle.mjs', import.meta.url))
console.log('Bundle y variables base de Plesk disponibles')
