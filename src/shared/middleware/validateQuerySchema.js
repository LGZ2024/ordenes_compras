export const validateQuerySchema = (schema) => (req, res, next) => {
  try {
    req.query = schema.parse(req.query)
    next()
  } catch (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Parámetros de consulta inválidos',
      details: error.issues?.map((e) => ({
        field: e.path?.join('.'),
        message: e.message
      }))
    })
  }
}
