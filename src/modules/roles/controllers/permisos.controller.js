import {
  createPermiso,
  deletePermiso,
  getCatalogo,
  getPermiso,
  listPermisos,
  listPermisosOpciones,
  setPermisoAcciones,
  updatePermiso
} from '../services/permisos.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const permisosController = {
  async opciones(_req, res) {
    return success(res, await listPermisosOpciones())
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listPermisos(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getPermiso(req.params.id))
  },

  async catalogo(_req, res) {
    return success(res, await getCatalogo())
  },

  async create(req, res) {
    return created(res, await createPermiso(req.body), 'Permiso creado exitosamente')
  },

  async update(req, res) {
    return updated(
      res,
      await updatePermiso(req.params.id, req.body),
      'Permiso actualizado correctamente'
    )
  },

  async remove(req, res) {
    await deletePermiso(req.params.id)
    return removed(res, 'Permiso eliminado correctamente')
  },

  async setAcciones(req, res) {
    const permisoAcciones = await setPermisoAcciones(req.params.id, req.body.acciones)
    return updated(res, permisoAcciones, 'Acciones actualizadas correctamente')
  }
}
