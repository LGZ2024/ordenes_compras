import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Rol } from '../../../models/roles.js'
import { Usuario } from '../../../models/usuarios.js'
import { Empresa } from '../../../models/empresas.js'
import { Permiso } from '../../../models/permisos.js'
import { replaceUsuarioEmpresas } from './empresas.service.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const usuarioInclude = [
  { model: Rol, as: 'rol' },
  { model: Empresa, as: 'empresas', through: { attributes: [] } }
]

export async function listUsuarios(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo', 'rol_id'],
    allowedSorts: ['id', 'nombre_completo', 'usuario', 'created_at'],
    defaultSort: [['id', 'DESC']]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (where.rol_id !== undefined) {
    const rolId = Number(where.rol_id)
    if (!Number.isInteger(rolId)) {
      throw new ValidationError('Filtro rol_id inválido')
    }
    where.rol_id = rolId
  }

  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [
      { nombre_completo: { [Op.like]: term } },
      { usuario: { [Op.like]: term } },
      { correo: { [Op.like]: term } }
    ]
  }

  const { rows, count } = await Usuario.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: usuarioInclude
  })

  return { rows, count, page, limit }
}

export async function getPermisosDeRol(rolId) {
  if (!rolId) return []
  const rol = await Rol.findByPk(rolId, {
    include: [{ model: Permiso, as: 'permisos', through: { attributes: [] } }]
  })
  return rol?.permisos?.map((permiso) => permiso.nombre) ?? []
}

export async function getUsuario(id, transaction) {
  const usuario = await Usuario.findByPk(id, { include: usuarioInclude, transaction })
  if (!usuario) {
    throw new NotFoundError('Usuario no encontrado', { id })
  }
  return usuario
}

async function assertUsuarioDisponible({ usuario, correo }, excludeId = null) {
  const whereUsuario = { usuario }
  if (excludeId != null) whereUsuario.id = { [Op.ne]: excludeId }
  if (await Usuario.findOne({ where: whereUsuario })) {
    throw new ConflictError(`El usuario ${usuario} ya existe`)
  }
  if (correo) {
    const whereCorreo = { correo }
    if (excludeId != null) whereCorreo.id = { [Op.ne]: excludeId }
    if (await Usuario.findOne({ where: whereCorreo })) {
      throw new ConflictError(`El correo ${correo} ya está registrado`)
    }
  }
}

export async function createUsuario(data) {
  const rol = await Rol.findByPk(data.rol_id)
  if (!rol || !rol.activo) {
    throw new ValidationError('El rol seleccionado no existe o está inactivo')
  }
  await assertUsuarioDisponible({ usuario: data.usuario, correo: data.correo })

  const { empresa_ids, ...usuarioData } = data
  try {
    if (empresa_ids) {
      return sequelize.transaction(async (transaction) => {
        const usuario = await Usuario.create(usuarioData, { transaction })
        await replaceUsuarioEmpresas(usuario.id, empresa_ids, transaction)
        return getUsuario(usuario.id, transaction)
      })
    }
    const usuario = await Usuario.create(usuarioData)
    return getUsuario(usuario.id)
  } catch (error) {
    throw toConflict(error, 'El usuario o correo ya existe')
  }
}

export async function updateUsuario(id, data, currentUserId) {
  const usuario = await Usuario.findByPk(id)
  if (!usuario) {
    throw new NotFoundError('Usuario no encontrado', { id })
  }

  const isSelf = currentUserId !== undefined && Number(id) === Number(currentUserId)
  if (isSelf) {
    if (data.activo === false) {
      throw new ConflictError('No puedes desactivar tu propio usuario')
    }
    if (data.rol_id !== undefined && Number(data.rol_id) !== usuario.rol_id) {
      throw new ValidationError('No puedes cambiar tu propio rol')
    }
    if (data.empresa_ids !== undefined) {
      throw new ValidationError('No puedes cambiar tus propias empresas')
    }
  }

  if (data.rol_id !== undefined && Number(data.rol_id) !== usuario.rol_id) {
    const rol = await Rol.findByPk(data.rol_id)
    if (!rol || !rol.activo) {
      throw new ValidationError('El rol seleccionado no existe o está inactivo')
    }
  }

  if (data.usuario !== undefined || data.correo !== undefined) {
    await assertUsuarioDisponible(
      { usuario: data.usuario ?? usuario.usuario, correo: data.correo ?? usuario.correo },
      usuario.id
    )
  }

  const { password, empresa_ids, ...fields } = data
  Object.assign(usuario, fields)
  if (password) {
    usuario.password = password
    usuario.token_version = (usuario.token_version ?? 0) + 1
  }
  usuario.updated_at = new Date()

  try {
    if (empresa_ids) {
      return sequelize.transaction(async (transaction) => {
        await usuario.save({ transaction })
        await replaceUsuarioEmpresas(usuario.id, empresa_ids, transaction)
        return getUsuario(usuario.id, transaction)
      })
    }
    await usuario.save()
    return getUsuario(usuario.id)
  } catch (error) {
    throw toConflict(error, 'El usuario o correo ya existe')
  }
}

// Restablecimiento por administrador: el hook beforeUpdate hashea la nueva contraseña.
// Reactiva la cuenta: si estaba desactivada, el reset es la vía de recuperación.
export async function resetPassword(id, newPassword) {
  const usuario = await Usuario.findByPk(id)
  if (!usuario) throw new NotFoundError('Usuario no encontrado', { id })
  usuario.password = newPassword
  usuario.token_version = (usuario.token_version ?? 0) + 1
  usuario.activo = true
  usuario.updated_at = new Date()
  await usuario.save()
  return getUsuario(id)
}

export async function deactivateUsuario(id, currentUserId) {
  if (Number(id) === Number(currentUserId)) {
    throw new ConflictError('No puedes desactivar tu propio usuario')
  }

  const usuario = await Usuario.findByPk(id)
  if (!usuario) {
    throw new NotFoundError('Usuario no encontrado', { id })
  }

  usuario.activo = false
  usuario.updated_at = new Date()
  await usuario.save()
  return usuario
}
