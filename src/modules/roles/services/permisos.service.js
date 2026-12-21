import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'
import { PermisoAccion } from '../../../models/permiso_acciones.js'
import { Modulo } from '../../../models/modulos.js'
import { Accion } from '../../../models/acciones.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const permisoInclude = [
  {
    model: PermisoAccion,
    as: 'permisoAcciones',
    include: [
      { model: Modulo, as: 'modulo' },
      { model: Accion, as: 'accion' }
    ]
  }
]

async function replacePermisoAcciones(permisoId, acciones, transaction) {
  const unique = []
  const seen = new Set()
  for (const { modulo_id, accion_id } of acciones) {
    const key = `${modulo_id}:${accion_id}`
    if (!seen.has(key)) {
      seen.add(key)
      unique.push({ permiso_id: permisoId, modulo_id, accion_id })
    }
  }

  if (unique.length) {
    const moduloIds = [...new Set(unique.map((item) => item.modulo_id))]
    const accionIds = [...new Set(unique.map((item) => item.accion_id))]
    const [modulos, accionesExistentes] = await Promise.all([
      Modulo.count({ where: { id: moduloIds }, transaction }),
      Accion.count({ where: { id: accionIds }, transaction })
    ])
    if (modulos !== moduloIds.length || accionesExistentes !== accionIds.length) {
      throw new ValidationError('Módulo o acción inexistente')
    }
  }

  await PermisoAccion.destroy({ where: { permiso_id: permisoId }, transaction })
  if (unique.length) {
    await PermisoAccion.bulkCreate(unique, { transaction })
  }
}

export async function listPermisos(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: [],
    allowedSorts: ['id', 'nombre', 'created_at'],
    defaultSort: [['id', 'DESC']]
  })

  if (query.search) {
    where.nombre = { [Op.like]: `%${query.search}%` }
  }

  const { rows, count } = await Permiso.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: permisoInclude
  })

  return { rows, count, page, limit }
}

export async function listPermisosOpciones() {
  return Permiso.findAll({ order: [['nombre', 'ASC']], attributes: ['id', 'nombre'] })
}

export async function getPermiso(id, transaction) {
  const permiso = await Permiso.findByPk(id, { include: permisoInclude, transaction })
  if (!permiso) {
    throw new NotFoundError('Permiso no encontrado', { id })
  }
  return permiso
}

export async function createPermiso(data) {
  const { acciones, ...permisoData } = data
  try {
    return await sequelize.transaction(async (transaction) => {
      const permiso = await Permiso.create(permisoData, { transaction })
      if (acciones) {
        await replacePermisoAcciones(permiso.id, acciones, transaction)
      }
      return getPermiso(permiso.id, transaction)
    })
  } catch (error) {
    throw toConflict(error, 'El permiso ya existe')
  }
}

export async function updatePermiso(id, data) {
  const permiso = await Permiso.findByPk(id)
  if (!permiso) {
    throw new NotFoundError('Permiso no encontrado', { id })
  }

  const { acciones, ...fields } = data
  Object.assign(permiso, fields)
  permiso.updated_at = new Date()

  try {
    return await sequelize.transaction(async (transaction) => {
      await permiso.save({ transaction })
      if (acciones) {
        await replacePermisoAcciones(permiso.id, acciones, transaction)
      }
      return getPermiso(permiso.id, transaction)
    })
  } catch (error) {
    throw toConflict(error, 'El permiso ya existe')
  }
}

export async function deletePermiso(id) {
  return sequelize.transaction(async (transaction) => {
    const permiso = await Permiso.findByPk(id, { transaction })
    if (!permiso) {
      throw new NotFoundError('Permiso no encontrado', { id })
    }

    const asignaciones = await RolPermiso.findAll({
      where: { permiso_id: permiso.id },
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (asignaciones.length > 0) {
      throw new ConflictError('No puedes eliminar un permiso asignado a un rol')
    }

    await PermisoAccion.destroy({ where: { permiso_id: permiso.id }, transaction })
    await permiso.destroy({ transaction })
  })
}

export async function getCatalogo() {
  const [modulos, acciones] = await Promise.all([
    Modulo.findAll({ where: { activo: true }, order: [['nombre', 'ASC']] }),
    Accion.findAll({ order: [['nombre', 'ASC']] })
  ])
  return { modulos, acciones }
}

export async function setPermisoAcciones(id, acciones) {
  const permiso = await Permiso.findByPk(id)
  if (!permiso) {
    throw new NotFoundError('Permiso no encontrado', { id })
  }

  await sequelize.transaction(async (transaction) => {
    await replacePermisoAcciones(permiso.id, acciones, transaction)
  })
  return (await getPermiso(id)).permisoAcciones
}
