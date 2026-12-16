import { Router } from 'express'

const ACTIONS = ['getAll', 'getOne', 'create', 'update', 'delete']

const normalizeMiddleware = (middleware, action) => {
  if (middleware == null) return []

  const stack = Array.isArray(middleware) ? middleware : [middleware]
  if (!stack.every((handler) => typeof handler === 'function')) {
    throw new TypeError(`Las middlewares de ${action} deben ser funciones`)
  }

  return stack
}

export class BaseRoutes {
  constructor(controller, { middlewares = {} } = {}) {
    for (const action of ACTIONS) {
      if (typeof controller?.[action] !== 'function') {
        throw new TypeError(`El controlador debe implementar el método ${action}()`)
      }
    }

    this.router = Router()
    const sharedMiddleware = normalizeMiddleware(middlewares.all, 'all')
    this.middlewares = Object.fromEntries(
      ACTIONS.map((action) => [
        action,
        [...sharedMiddleware, ...normalizeMiddleware(middlewares[action], action)]
      ])
    )

    this.registerCrudRoutes(controller)
  }

  registerCrudRoutes(controller) {
    this.router.get('/', ...this.middlewares.getAll, controller.getAll)
    this.router.get('/:id', ...this.middlewares.getOne, controller.getOne)
    this.router.post('/', ...this.middlewares.create, controller.create)
    this.router.patch('/:id', ...this.middlewares.update, controller.update)
    this.router.delete('/:id', ...this.middlewares.delete, controller.delete)
  }

  getRouter() {
    return this.router
  }
}
