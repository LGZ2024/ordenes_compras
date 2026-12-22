import { mensajeDeDetalles } from './validateSchema.js'

export const validateQuerySchema = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.query)
    req.validatedQuery = parsed
    try {
      // Express 5: req.query es getter sin setter; se sombrea con defineProperty si es posible
      Object.defineProperty(req, 'query', { value: parsed, configurable: true, writable: true })
    } catch {
      // fallback: consumidores deben leer req.validatedQuery ?? req.query
    }
    next()
  } catch (error) {
    const details = error.issues?.map((e) => ({
      field: e.path?.join('.'),
      message: e.message
    }))
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: mensajeDeDetalles(details, 'Parámetros de consulta inválidos'),
      details
    })
  }
}
