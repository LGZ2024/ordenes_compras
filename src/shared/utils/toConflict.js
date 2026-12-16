import { ConflictError } from './CustomError.js'

export function toConflict(error, message) {
  if (error?.name === 'SequelizeUniqueConstraintError') {
    return new ConflictError(message)
  }
  return error
}
