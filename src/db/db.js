import { Sequelize } from 'sequelize'
import { envs } from '../config/env.mjs'
import logger from '../shared/utils/logger.js'
import { registerAuditHooks } from '../shared/utils/auditHooks.js'

const getConnectionConfig = () => {
  const config = {
    dialect: 'mysql',
    host: envs.DB_CONFIG.host,
    port: 3306,
    username: envs.DB_CONFIG.user,
    password: envs.DB_CONFIG.password,
    database: envs.DB_CONFIG.database,
    logging: false,
    // logging: msg => logger.debug(msg),
    define: {
      timestamps: false,
      freezeTableName: true,
      underscored: true
    },
    pool: envs.DB_CONFIG.pool,
    dialectOptions: {
      connectTimeout: envs.DB_CONFIG.pool.acquire
    }
  }

  // Log de configuración para debug
  logger.debug('Configuración de base de datos:', {
    host: config.host,
    database: config.database,
    user: config.username
  })

  return config
}

const initializeConnection = async () => {
  try {
    const config = getConnectionConfig()
    const sequelize = new Sequelize(config)
    registerAuditHooks(sequelize)

    await sequelize.authenticate()
    logger.info('✅ Conexión establecida correctamente')

    return sequelize
  } catch (error) {
    logger.error('❌ Error conectando a la base de datos:', {
      message: error.message,
      code: error.original?.code,
      sqlMessage: error.original?.sqlMessage
    })
    throw error
  }
}

const sequelize = await initializeConnection()
export default sequelize
