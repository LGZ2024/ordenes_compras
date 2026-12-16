import cors from 'cors'
import { envs } from '../../config/env.mjs'

export const corsMiddleware = ({ acceptedOrigins = envs.CORS_ORIGINS } = {}) =>
  cors({
    origin: (origin, callback) => {
      if (!origin || acceptedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(null, false)
    },
    credentials: true
  })
