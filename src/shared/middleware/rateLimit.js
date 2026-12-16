import rateLimit from 'express-rate-limit'
import logger from '../utils/logger.js'

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 1000 : 100,
  message: {
    error: 'Demasiadas peticiones, por favor intente más tarde',
    message: 'Demasiadas peticiones, por favor intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn('Límite de peticiones excedido', {
      ip: req.ip,
      path: req.path
    })
    res.status(429).json(options.message)
  },
  skip: (req) => process.env.NODE_ENV === 'test' || req.path.startsWith('/public')
})

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 20 : 5,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    error: 'Demasiados intentos de inicio de sesión, intente más tarde',
    message: 'Demasiados intentos de inicio de sesión, intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn('Límite de intentos de login excedido', {
      ip: req.ip,
      user: req.body?.user
    })
    res.status(429).json(options.message)
  }
})

// rateLimit parqa crud('Create','Read','Update','Delete')
export const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 30 : 10,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    error: 'Demasiados intentos de inicio de sesión, intente más tarde',
    message: 'Demasiados intentos de inicio de sesión, intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn('Límite de intentos de login excedido', {
      ip: req.ip,
      user: req.body?.user
    })
    res.status(429).json(options.message)
  }
})
