import { describe, expect, it } from '@jest/globals'
import { errorHandler } from '../shared/middleware/error500Middleware.js'

const makeRes = () => {
  const res = { statusCalls: [], jsonCalls: [] }
  res.status = (code) => {
    res.statusCalls.push(code)
    return res
  }
  res.json = (payload) => {
    res.jsonCalls.push(payload)
    return res
  }
  return res
}

const makeReq = () => ({
  correlationId: 'test-correlation',
  originalUrl: '/api/test',
  method: 'POST',
  ip: '127.0.0.1',
  headers: { 'user-agent': 'jest' }
})

describe('errorHandler sequelize mapping', () => {
  it('maps foreign-key violations to 400 VALIDATION_ERROR', () => {
    const err = new Error('Cannot add or update a child row: a foreign key constraint fails')
    err.name = 'SequelizeForeignKeyConstraintError'
    const res = makeRes()
    errorHandler(err, makeReq(), res, () => {})
    expect(res.statusCalls).toEqual([400])
    expect(res.jsonCalls[0].error).toBe('VALIDATION_ERROR')
    expect(res.jsonCalls[0].correlationId).toBe('test-correlation')
  })

  it('maps unique violations to 409 CONFLICT', () => {
    const err = new Error('Duplicate entry')
    err.name = 'SequelizeUniqueConstraintError'
    const res = makeRes()
    errorHandler(err, makeReq(), res, () => {})
    expect(res.statusCalls).toEqual([409])
    expect(res.jsonCalls[0].error).toBe('CONFLICT')
  })

  it('keeps unknown errors as 500', () => {
    const err = new Error('boom')
    const res = makeRes()
    errorHandler(err, makeReq(), res, () => {})
    expect(res.statusCalls).toEqual([500])
    expect(res.jsonCalls[0].error).toBe('INTERNAL_SERVER_ERROR')
  })
})
