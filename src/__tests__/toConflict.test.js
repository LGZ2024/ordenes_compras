import { describe, expect, it } from '@jest/globals'
import { toConflict } from '../shared/utils/toConflict.js'
import { ConflictError } from '../shared/utils/CustomError.js'

describe('toConflict', () => {
  it('converts Sequelize unique errors into a 409 ConflictError', () => {
    const error = new Error('duplicate entry')
    error.name = 'SequelizeUniqueConstraintError'

    const result = toConflict(error, 'Ya existe')

    expect(result).toBeInstanceOf(ConflictError)
    expect(result.statusCode).toBe(409)
    expect(result.message).toBe('Ya existe')
  })

  it('passes any other error through unchanged', () => {
    const error = new Error('boom')
    expect(toConflict(error, 'Ya existe')).toBe(error)
  })
})
