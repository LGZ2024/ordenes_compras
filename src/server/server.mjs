import express from 'express'
import compression from 'compression'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'

// para nonce
import crypto from 'crypto'

// Librerias
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from '../shared/utils/swagger.js'
// Configuraciones
import loggerWiston from '../shared/utils/logger.js'
import { paths } from '../config/paths.js'

// middlewares
import { corsMiddleware } from '../shared/middleware/cors.js'
import { validateJSON } from '../shared/middleware/validateJsonMiddleware.js'
import { error404, errorHandler } from '../shared/middleware/error500Middleware.js'
import { correlationMiddleware } from '../shared/middleware/correlationMiddleware.js'
import { requestContextMiddleware } from '../shared/middleware/requestContextMiddleware.js'
import { unlink } from 'node:fs/promises'
import fileUpload from 'express-fileupload'
import { hstsMiddleware } from '../shared/middleware/hsts.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { apiLimiter } from '../shared/middleware/rateLimit.js'
import { registerViewRoutes } from './viewRoutes.js'

// Routers
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { empresasRouter } from '../modules/users/routes/empresas.routes.js'
import { rolesRouter } from '../modules/roles/routes/roles.routes.js'
import { permisosRouter } from '../modules/roles/routes/permisos.routes.js'
import { monedasRouter } from '../modules/catalogs/routes/monedas.routes.js'
import { unidadesRouter } from '../modules/catalogs/routes/unidades.routes.js'
import { metodosPagoRouter } from '../modules/catalogs/routes/metodosPago.routes.js'
import { condicionesRouter } from '../modules/catalogs/routes/condiciones.routes.js'
import { temporadasRouter } from '../modules/catalogs/routes/temporadas.routes.js'
import { regimenesFiscalesRouter } from '../modules/catalogs/routes/regimenesFiscales.routes.js'
import { productosRouter } from '../modules/catalogs/routes/productos.routes.js'
import { serviciosRouter } from '../modules/catalogs/routes/servicios.routes.js'
import { almacenesRouter } from '../modules/catalogs/routes/almacenes.routes.js'
import { centrosRouter } from '../modules/catalogs/routes/centros.routes.js'
import { proveedoresRouter } from '../modules/catalogs/routes/proveedores.routes.js'
import { preciosRouter } from '../modules/catalogs/routes/precios.routes.js'
import { solicitudesRouter } from '../modules/compras/routes/solicitudes.routes.js'
import { cotizacionesRouter } from '../modules/compras/routes/cotizaciones.routes.js'
import { presupuestosRouter } from '../modules/compras/routes/presupuestos.routes.js'
import { ordenesRouter } from '../modules/compras/routes/ordenes.routes.js'
import { recepcionesRouter } from '../modules/compras/routes/recepciones.routes.js'
import { facturasRouter } from '../modules/compras/routes/facturas.routes.js'
import { pagosRouter } from '../modules/compras/routes/pagos.routes.js'
import { inventarioRouter } from '../modules/inventario/routes/inventario.routes.js'
import { solicitudesInventarioRouter } from '../modules/inventario/routes/solicitudes-inventario.routes.js'
import { empresasOpcionesRouter } from '../modules/catalogs/routes/empresas.opciones.routes.js'

// Asociaciones
import { setupAssociations } from '../config/modelAssociations.js'

// Base de datos
import sequelize from '../db/db.js'

export const startServer = async (options) => {
  const { PORT, MODE } = options
  const isDev = MODE === 'development'

  const app = express()

  // Configura el directorio de uploads
  // MOTOR DE PLANTILLAS EJS
  app.set('views', paths.views)
  app.set('view engine', 'ejs')
  app.set('trust proxy', 1)

  // Redirect HTTP→HTTPS en producción
  if (MODE !== 'development') {
    app.use((req, res, next) => {
      if (req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(301, `https://${req.headers.host}${req.url}`)
      }
      next()
    })
  }

  // Middlewares
  if (MODE === 'development') {
    loggerWiston.info('🔧 Modo de desarrollo')
  } else {
    loggerWiston.info('📦 Modo de producción')
  }
  // Agregar middleware de correlación
  app.use(correlationMiddleware)
  app.use(requestContextMiddleware)

  // Morgan para logging de requests HTTP
  app.use(
    morgan(':method :url :status :res[content-length] - :response-time ms', {
      stream: { write: (message) => loggerWiston.info(message.trim()) },
      skip: (req) => req.path.startsWith('/public') || req.path === '/favicon.ico'
    })
  )

  app.use(
    compression({
      filter: (req, res) => {
        if (req.headers['x-no-compression']) {
          return false
        }
        return compression.filter(req, res)
      },
      level: 6 // nivel de compresión (0-9)
    })
  )

  // Middleware para generar nonce
  app.use((req, res, next) => {
    res.locals.nonce = crypto.randomBytes(16).toString('base64')
    next()
  })

  // Configuración de seguridad para permitir recursos externos mientras se mantiene la seguridad básica
  loggerWiston.info('🔒 helmet configurado')
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],

          scriptSrc: [
            "'self'",
            (req, res) => `'nonce-${res.locals.nonce}'`,
            'https://cdn.jsdelivr.net',
            'https://code.jquery.com',
            ...(isDev ? ["'unsafe-inline'"] : [])
          ],

          // Atributos de script bloqueados por defecto en helmet: no hay handlers inline en EJS;
          // los <script> inline llevan nonce. Verificado por prueba en appViews.test.js.
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://fonts.googleapis.com',
            'https://cdn.jsdelivr.net',
            'https://ka-f.fontawesome.com'
          ],

          fontSrc: [
            "'self'",
            'https://ka-f.fontawesome.com',
            'https://fonts.googleapis.com', // ✅ dominio de la hoja de estilos
            'https://fonts.gstatic.com', // ✅ dominio donde están los archivos de fuente reales
            'data:'
          ],

          connectSrc: [
            "'self'",
            'https://ka-f.fontawesome.com',
            'https://cdn.jsdelivr.net',
            'https://fonts.googleapis.com', // ✅ necesario para el service worker
            'https://fonts.gstatic.com', // ✅ necesario para el service worker
            ...(isDev ? ['http://localhost:3000'] : [])
          ],

          imgSrc: ["'self'", 'data:', 'blob:'],

          mediaSrc: ["'self'", 'blob:'],
          workerSrc: ["'self'", 'blob:'],
          childSrc: ["'self'", 'blob:'],

          frameSrc: ["'self'", ...(isDev ? ['http://localhost:3000'] : [])],

          frameAncestors: isDev ? ["'self'", 'http://localhost:3000'] : ["'self'"],

          objectSrc: ["'none'"],

          baseUri: ["'self'"],
          formAction: ["'self'"],

          ...(isDev ? {} : { upgradeInsecureRequests: null })
        }
      },

      hsts: isDev
        ? false
        : {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
          },

      noSniff: true,
      frameguard: { action: 'sameorigin' },
      hidePoweredBy: true,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },

      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'same-site' }
    })
  )
  // HSTS solo en producción
  app.use(hstsMiddleware)
  // Configurar middleware para cookies y validar JSON en los request
  app.use(cookieParser())

  app.use(csrfProtection)
  app.use('/api', apiLimiter)
  // Evitar cache de respuestas de la API (navegador/proxy)
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    res.set('Pragma', 'no-cache')
    res.set('Expires', '0')
    res.set('Surrogate-Control', 'no-store')
    next()
  })
  app.use(corsMiddleware())
  app.disable('x-powered-by')

  // Configuración de subida de archivos (ANTES de parseo JSON)
  app.use(
    fileUpload({
      useTempFiles: true,
      tempFileDir: './tmp', // Ruta relativa para compatibilidad Windows
      createParentPath: true,
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB límite (mismo que valida adjuntos)
      abortOnLimit: true,
      responseOnLimit: 'Archivo demasiado grande (máximo 10MB)'
    })
  )

  // Limpieza de temporales de upload que sigan en disco al terminar la respuesta
  // (archivos ya movidos/consumidos no existen en la ruta temporal: ENOENT se ignora)
  app.use((req, res, next) => {
    const tempPaths = []
    const collect = (file) => {
      if (!file) return
      if (Array.isArray(file)) return file.forEach(collect)
      if (file.tempFilePath) tempPaths.push(file.tempFilePath)
    }
    collect(req.files)
    if (tempPaths.length) {
      let limpiado = false
      const limpiar = () => {
        if (limpiado) return
        limpiado = true
        for (const tempPath of tempPaths) {
          unlink(tempPath).catch(() => {})
        }
      }
      res.once('finish', limpiar)
      res.once('close', limpiar)
    }
    next()
  })

  app.use(express.json({ limit: '10mb' }))
  app.use(
    express.urlencoded({
      limit: '10mb',
      extended: true
    })
  )
  // Después de los parsers: solo ahí puede atrapar SyntaxError de JSON inválido
  app.use(validateJSON)

  app.use('/api/usuarios', usuariosModuleRouter)
  app.use('/api/empresas', empresasOpcionesRouter)
  app.use('/api/empresas', empresasRouter)
  app.use('/api/roles', rolesRouter)
  app.use('/api/permisos', permisosRouter)
  app.use('/api/monedas', monedasRouter)
  app.use('/api/unidades-medida', unidadesRouter)
  app.use('/api/metodos-pago', metodosPagoRouter)
  app.use('/api/condiciones-pago', condicionesRouter)
  app.use('/api/temporadas', temporadasRouter)
  app.use('/api/regimenes-fiscales', regimenesFiscalesRouter)
  app.use('/api/productos', productosRouter)
  app.use('/api/servicios', serviciosRouter)
  app.use('/api/almacenes', almacenesRouter)
  app.use('/api/centros-costos', centrosRouter)
  app.use('/api/proveedores', proveedoresRouter)
  app.use('/api/proveedores', preciosRouter)
  app.use('/api/solicitudes', solicitudesRouter)
  app.use('/api/cotizaciones', cotizacionesRouter)
  app.use('/api/presupuestos', presupuestosRouter)
  app.use('/api/ordenes', ordenesRouter)
  app.use('/api/recepciones', recepcionesRouter)
  app.use('/api/facturas', facturasRouter)
  app.use('/api/pagos', pagosRouter)
  app.use('/api/inventario', inventarioRouter)
  app.use('/api/inventario/solicitudes', solicitudesInventarioRouter)

  registerViewRoutes(app)

  // Compat: favicon/manifests/CSS viejos seguían pidiendo estas rutas
  app.get(
    ['/images/LogoTransp.webp', '/images/LogoTransp.png', '/img/LogoTransp.png'],
    (_req, res) => {
      res.redirect(301, '/images/logo.svg')
    }
  )

  // Validar que la documentación está disponible solo en desarrollo
  if (MODE === 'development') {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
    loggerWiston.info('📚 Documentación API disponible en /api-docs')
  }

  // PAGINA DE Inicio
  app.get('/', (req, res) => {
    res.render('main', { error: null, registerError: null })
  })

  app.use(
    express.static(
      paths.public,
      isDev
        ? { maxAge: 0, etag: true }
        : {
            maxAge: '7d',
            setHeaders: (res, filePath) => {
              if (/\.(js|css)$/.test(filePath)) {
                res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
              }
            }
          }
    )
  )

  // Manejo de errores 404
  app.use(error404)

  // Manejo de errores 500
  app.use(errorHandler)
  try {
    // Verificar conexión a la base de datos antes de iniciar
    await sequelize.authenticate({
      retry: {
        max: 3,
        timeout: 10000
      }
    })
    setupAssociations()

    // Iniciamos el servidor en el puerto especificado
    app.listen(PORT, () => loggerWiston.info(`🚀 Servidor corriendo en puerto ${PORT}`))
  } catch (error) {
    loggerWiston.error('❌ Error al iniciar:', {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      }
    })
    process.exit(1)
  }
}
