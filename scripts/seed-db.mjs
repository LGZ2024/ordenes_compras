import sequelize from '../src/db/db.js'
import { fileURLToPath, pathToFileURL } from 'url'
import { dirname, join } from 'path'
import { glob } from 'glob'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

try {
  if (
    process.env.NODE_ENV === 'production' &&
    (!process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD.length < 8)
  ) {
    console.error(
      'SEED_ADMIN_PASSWORD es requerido (>= 8 caracteres) para sembrar producción: sin él no se crea el administrador'
    )
    process.exit(1)
  }
  const pattern = join(__dirname, '..', 'src', 'db', 'seeders', '*.mjs').replace(/\\/g, '/')
  const allFiles = (await glob(pattern)).sort()
  // Los *.seed.mjs son datos demo de desarrollo (IDs fijos de una BD local):
  // nunca corren en el seed normal/produccion. Correrlos a mano si se quieren.
  const files = allFiles.filter((f) => !f.endsWith('.seed.mjs'))
  const omitidos = allFiles.filter((f) => f.endsWith('.seed.mjs'))
  if (omitidos.length) {
    console.log(
      `Seeders demo omitidos (${omitidos.length}): ${omitidos.map((f) => f.split(/[\\/]/).pop()).join(', ')}`
    )
  }

  for (const filepath of files) {
    const name = filepath.split(/[\\/]/).pop()
    const module = await import(pathToFileURL(filepath).href)
    console.log(`Seeder ejecutando: ${name}`)
    await module.up({ context: sequelize.getQueryInterface() })
  }

  console.log(`✅ ${files.length} seeder(s) ejecutados (idempotente)`)
  console.log('✅ Seeders verificados')
  process.exit(0)
} catch (error) {
  console.error('❌ Error al ejecutar los seeders:', error.message)
  if (error.errors) console.error(JSON.stringify(error.errors, null, 2))
  if (error.stack) console.error(error.stack)
  process.exit(1)
}
