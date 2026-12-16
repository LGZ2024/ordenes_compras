import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Rol } from '../../../models/roles.js'
import { Usuario } from '../../../models/usuarios.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const rolInclude = [{ model: Permiso, as: 'permisos', through: { attributes: [] } }]

export async function listRoles(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'created_at'],
    defaultSort: [['id', 'DESC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }

  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ nombre: { [Op.like]: term } }, { descripcion: { [Op.like]: term } }]
  }

  const { rows, count } = await Rol.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: rolInclude
  })

  return { rows, count, page, limit }
}

export async function listRolesOpciones() {
  return Rol.findAll({ order: [['nombre', 'ASC']], attributes: ['id', 'nombre', 'activo'] })
}

export async function getRol(id) {
  const rol = await Rol.findByPk(id, { include: rolInclude })
  if (!rol) {
    throw new NotFoundError('Rol no encontrado', { id })
  }
  return rol
}

export async function createRol(data) {
  try {
    return await Rol.create(data)
  } catch (error) {
    throw toConflict(error, 'El rol ya existe')
  }
}

export async function updateRol(id, data) {
  const rol = await Rol.findByPk(id)
  if (!rol) {
    throw new NotFoundError('Rol no encontrado', { id })
  }

  Object.assign(rol, data)
  rol.updated_at = new Date()

  try {
    await rol.save()
    return rol
  } catch (error) {
    throw toConflict(error, 'El rol ya existe')
  }
}

export async function deactivateRol(id) {
  const rol = await Rol.findByPk(id)
  if (!rol) {
    throw new NotFoundError('Rol no encontrado', { id })
  }

  const usuarios = await Usuario.count({ where: { rol_id: rol.id } })
  if (usuarios > 0) {
    throw new ConflictError('No puedes desactivar un rol con usuarios asignados')
  }

  rol.activo = false
  rol.updated_at = new Date()
  await rol.save()
  return rol
}

export async function getRolPermisos(id) {
  const rol = await getRol(id)
  return rol.permisos
}

export async function setRolPermisos(id, permisoIds) {
  const rol = await Rol.findByPk(id)
  if (!rol) {
    throw new NotFoundError('Rol no encontrado', { id })
  }

  const uniqueIds = [...new Set(permisoIds.map((permisoId) => Number(permisoId)))]
  const permisos = uniqueIds.length ? await Permiso.findAll({ where: { id: uniqueIds } }) : []
  if (permisos.length !== uniqueIds.length) {
    throw new ValidationError('Uno o más permisos no existen')
  }

  return sequelize.transaction(async (transaction) => {
    await RolPermiso.destroy({ where: { rol_id: rol.id }, transaction })
    if (permisos.length) {
      await RolPermiso.bulkCreate(
        permisos.map((permiso) => ({ rol_id: rol.id, permiso_id: permiso.id })),
        { transaction }
      )
    }
    return permisos
  })
}
