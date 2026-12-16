import sequelize from '../src/db/db.js'
import { fileURLToPath, pathToFileURL } from 'url'
import { dirname, join } from 'path'
import { glob } from 'glob'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

try {
  const pattern = join(__dirname, '..', 'src', 'db', 'seeders', '*.mjs').replace(/\\/g, '/')
  const files = (await glob(pattern)).sort()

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
