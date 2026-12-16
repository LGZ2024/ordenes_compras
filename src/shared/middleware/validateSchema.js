export const validateSchema = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body)
    next()
  } catch (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Datos inválidos',
      details: error.issues?.map((e) => ({
        field: e.path?.join('.'),
        message: e.message
      }))
    })
  }
}
