import { describe, expect, it } from '@jest/globals'
import { csrfProtection, emitirTokenCsrf } from '../shared/middleware/csrf.js'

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

describe('csrfProtection response shape', () => {
  it('rejects mismatched tokens with error AND message fields', () => {
    const req = {
      cookies: { csrf_token: 'cookie-value' },
      headers: { 'x-csrf-token': 'other-value' },
      method: 'POST',
      originalUrl: '/api/test'
    }
    const res = makeRes()
    let nextCalled = false
    csrfProtection(req, res, () => {
      nextCalled = true
    })
    expect(nextCalled).toBe(false)
    expect(res.statusCalls).toEqual([403])
    expect(res.jsonCalls[0]).toHaveProperty('error')
    expect(res.jsonCalls[0]).toHaveProperty('message')
  })

  it('accepts matching signed tokens', () => {
    const token = emitirTokenCsrf()
    const req = {
      cookies: { csrf_token: token },
      headers: { 'x-csrf-token': token },
      method: 'POST',
      originalUrl: '/api/test'
    }
    const res = makeRes()
    let nextCalled = false
    csrfProtection(req, res, () => {
      nextCalled = true
    })
    expect(nextCalled).toBe(true)
    expect(res.statusCalls).toHaveLength(0)
  })

  it('rejects matching but unsigned tokens (cookie fixation)', () => {
    const req = {
      cookies: { csrf_token: 'same-value' },
      headers: { 'x-csrf-token': 'same-value' },
      method: 'POST',
      originalUrl: '/api/test'
    }
    const res = makeRes()
    let nextCalled = false
    csrfProtection(req, res, () => {
      nextCalled = true
    })
    expect(nextCalled).toBe(false)
    expect(res.statusCalls).toEqual([403])
  })
})
