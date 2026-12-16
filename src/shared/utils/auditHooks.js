import { getCurrentUserId } from '../context/requestContext.js'

const hasAttribute = (model, field) => Boolean(model?.rawAttributes?.[field])

const getUser = (options = {}) => {
  if (options.skipAudit) {
    return null
  }

  if (options.auditUserId !== undefined) {
    return options.auditUserId
  }

  if (options.userId !== undefined) {
    return options.userId
  }

  return getCurrentUserId()
}

export const auditCreate = (instance, options) => {
  const userId = getUser(options)

  if (userId === null || userId === undefined) {
    return
  }

  for (const field of ['created_by', 'updated_by']) {
    if (!hasAttribute(instance.constructor, field)) {
      continue
    }

    const value = instance.get(field)

    if (value === null || value === undefined) {
      instance.set(field, userId)
    }
  }
}

export const auditBulkCreate = (instances, options) => {
  for (const instance of instances) {
    auditCreate(instance, options)
  }
}

export const auditUpdate = (instance, options) => {
  const userId = getUser(options)

  if (userId !== null && userId !== undefined && hasAttribute(instance.constructor, 'updated_by')) {
    instance.set('updated_by', userId)
  }
}

export const auditBulkUpdate = (options) => {
  const userId = getUser(options)
  const model = options.model

  if (userId === null || userId === undefined || !hasAttribute(model, 'updated_by')) {
    return
  }

  options.attributes.updated_by = userId

  if (Array.isArray(options.fields) && !options.fields.includes('updated_by')) {
    options.fields.push('updated_by')
  }
}

export const auditDestroy = async (instance, options) => {
  const userId = getUser(options)

  if (
    userId === null ||
    userId === undefined ||
    !hasAttribute(instance.constructor, 'deleted_by')
  ) {
    return
  }

  instance.set('deleted_by', userId)

  await instance.save({
    fields: ['deleted_by'],
    hooks: false,
    silent: true,
    transaction: options.transaction,
    validate: false
  })
}

export const auditBulkDestroy = (options) => {
  const userId = getUser(options)

  if (userId === null || userId === undefined || !hasAttribute(options.model, 'deleted_by')) {
    return
  }

  options.auditUserId = userId
  options.individualHooks = true
}

export const registerAuditHooks = (sequelize) => {
  sequelize.addHook('beforeCreate', auditCreate)
  sequelize.addHook('beforeBulkCreate', auditBulkCreate)
  sequelize.addHook('beforeUpdate', auditUpdate)
  sequelize.addHook('beforeBulkUpdate', auditBulkUpdate)
  sequelize.addHook('beforeDestroy', auditDestroy)
  sequelize.addHook('beforeBulkDestroy', auditBulkDestroy)
}
