import { envs } from '../../config/env.mjs'

export const hstsMiddleware = (req, res, next) => {
  if (envs.MODE === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  }
  next()
}
