import {
  createRol,
  deactivateRol,
  getRol,
  getRolPermisos,
  listRoles,
  listRolesOpciones,
  setRolPermisos,
  updateRol
} from '../services/roles.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const rolesController = {
  async opciones(_req, res) {
    return success(res, await listRolesOpciones())
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listRoles(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getRol(req.params.id))
  },

  async create(req, res) {
    return created(res, await createRol(req.body), 'Rol creado exitosamente')
  },

  async update(req, res) {
    return updated(res, await updateRol(req.params.id, req.body), 'Rol actualizado correctamente')
  },

  async remove(req, res) {
    await deactivateRol(req.params.id)
    return removed(res, 'Rol desactivado correctamente')
  },

  async getPermisos(req, res) {
    return success(res, await getRolPermisos(req.params.id))
  },

  async setPermisos(req, res) {
    const permisos = await setRolPermisos(req.params.id, req.body.permiso_ids)
    return updated(res, permisos, 'Permisos actualizados correctamente')
  }
}
