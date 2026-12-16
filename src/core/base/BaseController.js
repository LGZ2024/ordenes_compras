import { asyncHandler } from '../../shared/utils/asyncHandler.js'
import { paginated, success, created, updated, removed } from '../../shared/utils/response.js'
import { parsePagination } from '../../shared/utils/pagination.js'

const MODEL_METHODS = ['getAll', 'getOneId', 'create', 'update', 'delete']

export class BaseController {
  constructor(model, { entityName = model?.entityName || 'Recurso', resolveUserId } = {}) {
    if (!model) {
      throw new TypeError('BaseController requiere un modelo')
    }

    for (const method of MODEL_METHODS) {
      if (typeof model[method] !== 'function') {
        throw new TypeError(`El modelo debe implementar el método ${method}()`)
      }
    }

    this.model = model
    this.entityName = entityName
    this.resolveUserId =
      resolveUserId ||
      ((req) => req.user?.idUsuario ?? req.user?.id ?? req.session?.user?.id ?? null)

    for (const action of ['getAll', 'getOne', 'create', 'update', 'delete']) {
      this[action] = asyncHandler(this[action].bind(this))
    }
  }

  async getAll(req, res) {
    const pagination = parsePagination(req.query)
    const result = await this.model.getAll({ pagination })
    const page = Math.floor(pagination.offset / pagination.limit) + 1

    return paginated(res, result.data, result.total, page, pagination.limit)
  }

  async getOne(req, res) {
    const result = await this.model.getOneId({ id: req.params.id })
    return success(res, result)
  }

  async create(req, res) {
    const result = await this.model.create({
      data: req.body,
      userId: this.resolveUserId(req)
    })

    return created(res, null, result?.message || `${this.entityName} creado exitosamente`)
  }

  async update(req, res) {
    const result = await this.model.update({
      id: req.params.id,
      data: req.body,
      userId: this.resolveUserId(req)
    })

    return updated(res, null, result?.message || `${this.entityName} actualizado correctamente`)
  }

  async delete(req, res) {
    const result = await this.model.delete({ id: req.params.id })
    return removed(res, result?.message || `${this.entityName} eliminado correctamente`)
  }
}
