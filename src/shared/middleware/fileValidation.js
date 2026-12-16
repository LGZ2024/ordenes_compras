import { unlink } from 'fs/promises'
import { validateMagicBytes } from '../utils/fileValidation.js'
import logger from '../utils/logger.js'

export function validateUpload(_fieldName) {
  return async (req, res, next) => {
    const file = req.file
    if (!file) return next()

    const valid = await validateMagicBytes(file.path, file.mimetype)
    if (!valid) {
      await unlink(file.path).catch(() => {})
      logger.warn('Archivo rechazado por magic bytes inválidos', {
        field: file.fieldname,
        originalname: file.originalname,
        mimetype: file.mimetype,
        path: file.path
      })
      return res.status(400).json({ error: 'El archivo subido no coincide con el tipo esperado' })
    }

    next()
  }
}
