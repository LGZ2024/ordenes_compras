import sequelize from '../src/db/db.js'
import { Umzug, SequelizeStorage } from 'umzug'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { createRequire } from 'module'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const require = createRequire(import.meta.url)

// Las migraciones usan el estilo sequelize-cli: up(queryInterface).
// Umzug v3 invoca up({ context }), por eso se adaptan con resolve.
const resolveMigration = ({ name, path, context }) => {
  const migration = require(path)
  return {
    name,
    up: async () => migration.up(context),
    down: migration.down ? async () => migration.down(context) : undefined
  }
}

try {
  const umzug = new Umzug({
    migrations: {
      glob: join(__dirname, '..', 'src', 'db', 'migrations', '*.cjs').replace(/\\/g, '/'),
      resolve: resolveMigration
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
  })

  const pending = await umzug.pending()
  if (pending.length > 0) {
    console.log(`Ejecutando ${pending.length} migraciones pendientes...`)
    await umzug.up()
    console.log('✅ Migraciones ejecutadas correctamente')
  } else {
    console.log('📦 Base de datos al día — sin migraciones pendientes')
  }

  console.log('✅ Conexión OK')
  process.exit(0)
} catch (error) {
  console.error('❌ Error al verificar la base de datos:', error.message)
  process.exit(1)
}
