import { runWithRequestContext } from '../context/requestContext.js'

export const requestContextMiddleware = (req, res, next) => {
  runWithRequestContext({ req, correlationId: req.correlationId }, next)
}
