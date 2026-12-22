import crypto from 'crypto'

const CSRF_COOKIE = 'csrf_token'
const CSRF_HEADER = 'x-csrf-token'

const secreto = () => {
  if (process.env.CSRF_SECRET || process.env.SECRET_JWT_KEY) {
    return process.env.CSRF_SECRET || process.env.SECRET_JWT_KEY
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CSRF_SECRET o SECRET_JWT_KEY requerido en producción')
  }
  return 'csrf-dev-secret-no-usar-en-produccion'
}

// Token firmado: random.firmaHMAC. Sin firma, una cookie fijada desde un
// subdominio daría un par cookie/header válido conocido por el atacante.
export const emitirTokenCsrf = () => {
  const aleatorio = crypto.randomBytes(32).toString('hex')
  const firma = crypto.createHmac('sha256', secreto()).update(aleatorio).digest('hex')
  return `${aleatorio}.${firma}`
}

const firmaValida = (token) => {
  if (typeof token !== 'string') return false
  const [aleatorio, firma, ...resto] = token.split('.')
  if (!aleatorio || !firma || resto.length) return false
  const esperada = crypto.createHmac('sha256', secreto()).update(aleatorio).digest('hex')
  const a = Buffer.from(firma)
  const b = Buffer.from(esperada)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function csrfProtection(req, res, next) {
  if (/^(GET|HEAD|OPTIONS)$/i.test(req.method)) {
    const actual = req.cookies[CSRF_COOKIE]
    const token = actual && firmaValida(actual) ? actual : emitirTokenCsrf()
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000
    })
    return next()
  }

  const cookieToken = req.cookies[CSRF_COOKIE]
  const headerToken = req.headers[CSRF_HEADER]

  const tokenMatches = (() => {
    if (!cookieToken || !headerToken) return false
    const a = Buffer.from(String(cookieToken))
    const b = Buffer.from(String(headerToken))
    return a.length === b.length && crypto.timingSafeEqual(a, b) && firmaValida(cookieToken)
  })()

  if (!tokenMatches) {
    return res.status(403).json({ error: 'Token CSRF inválido', message: 'Token CSRF inválido' })
  }

  next()
}
