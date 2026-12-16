import {
  CustomError,
  NotFoundError,
  ValidationError,
  DatabaseError,
  ConflictError
} from '../../shared/utils/CustomError.js'
import {
  cacheEvents,
  generateCacheKey,
  getCachedData,
  setCachedData
} from '../../shared/utils/cache.js'

export class BaseModel {
  constructor(entityName, sequelizeModel, options = {}) {
    this.entityName = entityName
    this.model = sequelizeModel
    this.useCache = options.useCache !== false
    this.primaryKey = options.primaryKey || 'id'
  }

  async getAllSelect(attributes = ['id', 'nombre'], whereClause = {}) {
    try {
      const cacheKey = generateCacheKey(
        `${this.entityName.toLowerCase()}_getAllSelect`,
        whereClause
      )
      const cached = getCachedData(cacheKey)
      if (cached) return cached
      const entities = await this.model.findAll({
        attributes,
        where: {
          ...whereClause,
          status: true
        }
      })
      setCachedData(cacheKey, entities)
      return entities
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError(`Error al obtener ${this.entityName}: ${e.message}`)
    }
  }

  async getAll({ pagination = {}, attributes = null } = {}) {
    const cacheKey = this.useCache
      ? generateCacheKey(`${this.entityName.toLowerCase()}_getAll`, pagination)
      : null
    const cached = this.useCache ? getCachedData(cacheKey) : null
    if (cached) return cached
    try {
      const query = { ...pagination }
      if (attributes) query.attributes = attributes
      const data = await this.model.findAndCountAll(query)
      const result = {
        data: data.rows,
        total: data.count,
        offset: pagination.offset || 0,
        limit: pagination.limit || data.count
      }
      if (this.useCache) setCachedData(cacheKey, result)
      return result
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError(`Error al obtener ${this.entityName}: ${e.message}`)
    }
  }

  async getOneId({ id }) {
    try {
      if (!id) throw new ValidationError('ID es requerido')
      const entity = await this.model.findByPk(id)
      if (!entity) throw new NotFoundError(`${this.entityName} no encontrado`)
      return entity
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError(`Error al obtener ${this.entityName}: ${e.message}`)
    }
  }

  async create({ data, userId }) {
    try {
      await this.model.create(data, { userId })
      if (this.useCache) cacheEvents.emit('entity:changed', this.entityName.toLowerCase())
      return { message: `${this.entityName} creado exitosamente` }
    } catch (e) {
      if (e instanceof CustomError) throw e
      if (e.name === 'SequelizeUniqueConstraintError') {
        const field = e.errors?.[0]?.path || 'registro'
        throw new ConflictError(`El ${field} ya existe`)
      }
      throw new DatabaseError(`Error al crear ${this.entityName}: ${e.message}`)
    }
  }

  async update({ id, data, userId }) {
    try {
      if (!id) throw new ValidationError('ID es requerido')
      const entity = await this.model.findByPk(id)
      if (!entity) throw new NotFoundError(`${this.entityName} no encontrado`)
      Object.assign(entity, data)
      await entity.save({ userId })
      if (this.useCache) cacheEvents.emit('entity:changed', this.entityName.toLowerCase())
      return { message: `${this.entityName} actualizado correctamente` }
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError(`Error al actualizar ${this.entityName}: ${e.message}`)
    }
  }

  async delete({ id }) {
    try {
      if (!id) throw new ValidationError('ID es requerido')
      const entity = await this.model.findByPk(id)
      if (!entity) throw new NotFoundError(`${this.entityName} no encontrado`)
      await entity.destroy()
      if (this.useCache) cacheEvents.emit('entity:deleted', this.entityName.toLowerCase())
      return { message: `${this.entityName} eliminado correctamente con id ${id}` }
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError(`Error al eliminar ${this.entityName}: ${e.message}`)
    }
  }
}
