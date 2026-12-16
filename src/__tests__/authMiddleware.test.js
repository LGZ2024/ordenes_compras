import { describe, expect, it } from '@jest/globals'
import { SignJWT } from 'jose'
import { authenticate } from '../shared/middleware/authMiddleware.js'

const secret = new TextEncoder().encode(process.env.SECRET_JWT_KEY)

const createRequest = (token) => ({
  cookies: token ? { access_token: token } : {},
  path: '/api/resource'
})

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(statusCode) {
    this.statusCode = statusCode
    return this
  },
  json(body) {
    this.body = body
    return this
  },
  render(_view, body) {
    this.body = body
    return this
  }
})

const createToken = ({ alg = 'HS256', expiration = '2m' } = {}) => {
  const token = new SignJWT({ id: 17, rol: 'compras' })
    .setProtectedHeader({ alg })
    .setExpirationTime(expiration)

  return token.sign(secret)
}

describe('authenticate middleware', () => {
  it('accepts a valid HS256 token and populates user data', async () => {
    const req = createRequest(await createToken())
    const res = createResponse()
    let nextCalled = false

    await authenticate(req, res, () => {
      nextCalled = true
    })

    expect(nextCalled).toBe(true)
    expect(req.session.user.id).toBe(17)
    expect(req.userRole).toBe('compras')
  })

  it('rejects a token signed with an unsupported algorithm', async () => {
    const req = createRequest(await createToken({ alg: 'HS512' }))
    const res = createResponse()
    let nextCalled = false

    await authenticate(req, res, () => {
      nextCalled = true
    })

    expect(nextCalled).toBe(false)
    expect(res.statusCode).toBe(401)
  })

  it('rejects expired tokens', async () => {
    const expiredAt = Math.floor(Date.now() / 1000) - 1
    const req = createRequest(await createToken({ expiration: expiredAt }))
    const res = createResponse()

    await authenticate(req, res, () => {
      throw new Error('Expired token was accepted')
    })

    expect(res.statusCode).toBe(401)
  })

  it('rejects requests without a token', async () => {
    const req = createRequest()
    const res = createResponse()

    await authenticate(req, res, () => {
      throw new Error('Unauthenticated request was accepted')
    })

    expect(res.statusCode).toBe(403)
  })
})
