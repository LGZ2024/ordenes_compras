import {
  createUsuario,
  deactivateUsuario,
  getPermisosDeRol,
  getUsuario,
  listUsuarios,
  resetPassword,
  updateUsuario
} from '../services/usuarios.service.js'
import { setUsuarioEmpresas } from '../services/empresas.service.js'
import { safeUsuario } from '../utils/safeUsuario.js'
import { ValidationError } from '../../../shared/utils/CustomError.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const usuariosController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listUsuarios(req.query)
    return paginated(res, rows.map(safeUsuario), count, page, limit)
  },

  async getOne(req, res) {
    return success(res, safeUsuario(await getUsuario(req.params.id)))
  },

  async create(req, res) {
    return created(res, safeUsuario(await createUsuario(req.body)), 'Usuario creado exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      safeUsuario(await updateUsuario(req.params.id, req.body, req.currentUser.id)),
      'Usuario actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deactivateUsuario(req.params.id, req.currentUser.id)
    return removed(res, 'Usuario desactivado correctamente')
  },

  async me(req, res) {
    const usuario = await getUsuario(req.currentUser.id)
    return success(res, {
      ...safeUsuario(usuario),
      permisos: await getPermisosDeRol(usuario.rol_id)
    })
  },

  async resetPassword(req, res) {
    return updated(
      res,
      safeUsuario(await resetPassword(req.params.id, req.body.password)),
      'Contraseña restablecida correctamente'
    )
  },

  async setEmpresas(req, res) {
    if (Number(req.params.id) === Number(req.currentUser.id)) {
      throw new ValidationError('No puedes cambiar tus propias empresas')
    }
    const empresas = await setUsuarioEmpresas(req.params.id, req.body.empresa_ids)
    return updated(res, empresas, 'Empresas actualizadas correctamente')
  }
}
