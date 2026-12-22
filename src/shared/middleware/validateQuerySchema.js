import { mensajeDeDetalles } from './validateSchema.js'

export const validateQuerySchema = (schema) => (req, res, next) => {
  try {
    req.query = schema.parse(req.query)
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
