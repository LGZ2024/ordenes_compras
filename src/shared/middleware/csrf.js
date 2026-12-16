import crypto from 'crypto'

const CSRF_COOKIE = 'csrf_token'
const CSRF_HEADER = 'x-csrf-token'

export function csrfProtection(req, res, next) {
  if (/^(GET|HEAD|OPTIONS)$/i.test(req.method)) {
    const token = req.cookies[CSRF_COOKIE] || crypto.randomBytes(32).toString('hex')
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000
    })
    return next()
  }

  const cookieToken = req.cookies[CSRF_COOKIE]
  const headerToken = req.headers[CSRF_HEADER]

  const tokenMatches = (() => {
    if (!cookieToken || !headerToken) return false
    const a = Buffer.from(String(cookieToken))
    const b = Buffer.from(String(headerToken))
    return a.length === b.length && crypto.timingSafeEqual(a, b)
  })()

  if (!tokenMatches) {
    return res.status(403).json({ error: 'Token CSRF inválido', message: 'Token CSRF inválido' })
  }

  next()
}
