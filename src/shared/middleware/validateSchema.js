export const mensajeDeDetalles = (detalles, prefijo = 'Datos inválidos') => {
  if (!detalles?.length) return prefijo
  const resumen = detalles
    .slice(0, 5)
    .map((d) => `${d.field || 'general'}: ${d.message}`)
    .join('; ')
  const extra = detalles.length > 5 ? ` (y ${detalles.length - 5} más)` : ''
  return `${prefijo}: ${resumen}${extra}`
}

export const mensajeDeIssues = (issues, prefijo) =>
  mensajeDeDetalles(
    (issues || []).map((e) => ({ field: e.path?.join('.'), message: e.message })),
    prefijo
  )

export const validateSchema = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body)
    next()
  } catch (error) {
    const details = error.issues?.map((e) => ({
      field: e.path?.join('.'),
      message: e.message
    }))
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: mensajeDeDetalles(details),
      details
    })
  }
}
