import logger from '../utils/logger.js'
import { CustomError } from '../utils/CustomError.js'
import { envs } from '../../config/env.mjs'
import { mensajeDeDetalles } from './validateSchema.js'

export const error404 = async (req, res, _next) => {
  const url = req.originalUrl || req.path || ''
  if (url.startsWith('/api/') || url === '/api') {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: 'La página que buscas no fue encontrada.'
    })
  }
  return res.status(404).render('errorPage', {
    codeError: '404',
    title: '404 - Página no encontrada',
    errorMsg: 'La página que buscas no fue encontrada.'
  })
}

export const errorHandler = (err, req, res, _next) => {
  const correlationId = req.correlationId
  const errorContext = {
    correlationId,
    url: req.originalUrl,
    method: req.method,
    userId: req.session?.user?.id,
    userRole: req.session?.user?.rol,
    ip: req.ip,
    userAgent: req.headers['user-agent']
  }

  logger.logError(err, errorContext)

  const withCorrelation = (payload) => ({
    ...payload,
    correlationId
  })

  // Errores conocidos
  if (err instanceof CustomError) {
    return res.status(err.statusCode).json(
      withCorrelation({
        error: err.errorCode,
        message: err.message,
        details: envs.MODE === 'development' ? err.details : undefined,
        timestamp: err.timestamp
      })
    )
  }

  // Error de Sequelize
  if (err.name === 'SequelizeValidationError') {
    const details = err.errors.map((e) => ({
      field: e.path,
      message: e.message
    }))
    return res.status(400).json(
      withCorrelation({
        error: 'VALIDATION_ERROR',
        message: mensajeDeDetalles(details, 'Error de validación en la base de datos'),
        details
      })
    )
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    const campos = Object.entries(err.fields || {})
      .map(([campo, valor]) => `${campo} = ${valor}`)
      .join(', ')
    return res.status(400).json(
      withCorrelation({
        error: 'VALIDATION_ERROR',
        message: `Referencia inválida: el registro relacionado no existe${campos ? ` (${campos})` : ''}`,
        timestamp: new Date().toISOString()
      })
    )
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const details = (err.errors || []).map((e) => ({
      field: e.path,
      message: `duplicado: ${e.value}`
    }))
    return res.status(409).json(
      withCorrelation({
        error: 'CONFLICT',
        message: mensajeDeDetalles(details, 'El registro ya existe (valor duplicado)'),
        details,
        timestamp: new Date().toISOString()
      })
    )
  }

  // Error no controlado
  const statusCode = err.statusCode || 500
  return res.status(statusCode).json(
    withCorrelation({
      error: 'INTERNAL_SERVER_ERROR',
      message: envs.MODE === 'production' ? 'Error interno del servidor' : err.message,
      timestamp: new Date().toISOString()
    })
  )
}
