import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it, jest } from '@jest/globals'
import { Sequelize, DataTypes } from 'sequelize'
import { getCurrentUserId, runWithRequestContext } from '../shared/context/requestContext.js'
import { requestContextMiddleware } from '../shared/middleware/requestContextMiddleware.js'
import { registerAuditHooks } from '../shared/utils/auditHooks.js'

const createAuditModel = () => {
  const sequelize = new Sequelize('database', 'user', 'password', {
    dialect: 'mysql',
    logging: false
  })

  registerAuditHooks(sequelize)

  return sequelize.define(
    'auditoria_prueba',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      created_by: DataTypes.INTEGER,
      updated_by: DataTypes.INTEGER,
      deleted_by: DataTypes.INTEGER
    },
    {
      tableName: 'auditoria_prueba',
      timestamps: false
    }
  )
}

describe('request context', () => {
  it('returns no user outside a request context', () => {
    expect(getCurrentUserId()).toBeNull()
  })

  it('exposes the authenticated request user to audit hooks', () => {
    const req = { user: { id: 17, idUsuario: 17 } }

    requestContextMiddleware(req, {}, () => {
      expect(getCurrentUserId()).toBe(17)
    })
  })

  it('keeps the context through asynchronous middleware', async () => {
    const req = {}

    await new Promise((resolve) => {
      requestContextMiddleware(req, {}, async () => {
        await Promise.resolve()
        req.user = { idUsuario: 33 }
        expect(getCurrentUserId()).toBe(33)
        resolve()
      })
    })
  })

  it('falls back to the session user when req.user is empty', () => {
    const req = { session: { user: { id: 8 } } }

    requestContextMiddleware(req, {}, () => {
      expect(getCurrentUserId()).toBe(8)
    })
  })

  it('reads the user lazily so auth middleware can populate it later', () => {
    const req = {}

    requestContextMiddleware(req, {}, () => {
      req.user = { idUsuario: 42 }
      expect(getCurrentUserId()).toBe(42)
    })
  })
})

describe('audit hooks', () => {
  it('sets created_by and updated_by on create', async () => {
    const Model = createAuditModel()
    const instance = Model.build({})

    await Model.runHooks('beforeCreate', instance, { userId: 9 })

    expect(instance.get('created_by')).toBe(9)
    expect(instance.get('updated_by')).toBe(9)
  })

  it('does not overwrite an explicit created_by value', async () => {
    const Model = createAuditModel()
    const instance = Model.build({ created_by: 3 })

    await Model.runHooks('beforeCreate', instance, { userId: 9 })

    expect(instance.get('created_by')).toBe(3)
  })

  it('sets updated_by on update', async () => {
    const Model = createAuditModel()
    const instance = Model.build({ id: 1 })

    await Model.runHooks('beforeUpdate', instance, { userId: 9 })

    expect(instance.get('updated_by')).toBe(9)
  })

  it('sets audit fields on every instance created with bulkCreate', async () => {
    const Model = createAuditModel()
    const instances = [Model.build({}), Model.build({})]

    await Model.runHooks('beforeBulkCreate', instances, { userId: 9 })

    expect(instances.map((instance) => instance.get('created_by'))).toEqual([9, 9])
    expect(instances.map((instance) => instance.get('updated_by'))).toEqual([9, 9])
  })

  it('adds updated_by to a bulk update', async () => {
    const Model = createAuditModel()
    const options = {
      model: Model,
      attributes: { estado: 'pagada' },
      userId: 9
    }

    await Model.runHooks('beforeBulkUpdate', options)

    expect(options.attributes.updated_by).toBe(9)
  })

  it('persists deleted_by before a paranoid destroy', async () => {
    const Model = createAuditModel()
    const instance = Model.build({ id: 1 })
    instance.save = jest.fn().mockResolvedValue(instance)

    await Model.runHooks('beforeDestroy', instance, { userId: 9 })

    expect(instance.get('deleted_by')).toBe(9)
    expect(instance.save).toHaveBeenCalledWith(
      expect.objectContaining({
        fields: ['deleted_by'],
        hooks: false,
        silent: true
      })
    )
  })

  it('forces individual hooks on bulk destroy so deleted_by is recorded', async () => {
    const Model = createAuditModel()
    const options = { model: Model, where: { id: 1 }, userId: 9 }

    await Model.runHooks('beforeBulkDestroy', options)

    expect(options.individualHooks).toBe(true)
  })

  it('uses an explicit audit user over the request user', async () => {
    const Model = createAuditModel()
    const instance = Model.build({})
    const req = { user: { idUsuario: 21 } }

    await runWithRequestContext({ req }, () =>
      Model.runHooks('beforeCreate', instance, { auditUserId: 31 })
    )

    expect(instance.get('created_by')).toBe(31)
  })

  it('skips audit fields when auditing is disabled', async () => {
    const Model = createAuditModel()
    const instance = Model.build({})

    await Model.runHooks('beforeCreate', instance, { userId: 9, skipAudit: true })

    expect(instance.get('created_by')).toBeUndefined()
    expect(instance.get('updated_by')).toBeUndefined()
  })

  it('ignores models without audit columns', async () => {
    const sequelize = new Sequelize('database', 'user', 'password', {
      dialect: 'mysql',
      logging: false
    })

    registerAuditHooks(sequelize)

    const Model = sequelize.define(
      'sin_auditoria',
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true
        }
      },
      {
        tableName: 'sin_auditoria',
        timestamps: false
      }
    )
    const instance = Model.build({})

    await expect(Model.runHooks('beforeCreate', instance, { userId: 9 })).resolves.toBeUndefined()
  })

  it('uses the current request user when no explicit user is provided', async () => {
    const Model = createAuditModel()
    const instance = Model.build({})
    const req = { user: { idUsuario: 21 } }

    await runWithRequestContext({ req }, () => Model.runHooks('beforeCreate', instance, {}))

    expect(instance.get('created_by')).toBe(21)
  })
})

describe('paranoid model configuration', () => {
  const models = [
    'proveedores',
    'solicitudes_compras',
    'conceptos_solicituds',
    'cotizaciones',
    'conceptos_cotizacion',
    'documentos',
    'ordenes_compra',
    'conceptos_orden_compra',
    'recepciones'
  ]

  it.each(models)('%s enables soft delete with the SQL timestamp columns', (model) => {
    const source = fs.readFileSync(path.join(process.cwd(), 'src', 'models', `${model}.js`), 'utf8')

    expect(source).toMatch(/timestamps:\s*true/)
    expect(source).toMatch(/createdAt:\s*'created_at'/)
    expect(source).toMatch(/updatedAt:\s*'updated_at'/)
    expect(source).toMatch(/deletedAt:\s*'deleted_at'/)
    expect(source).toMatch(/paranoid:\s*true/)
  })
})
