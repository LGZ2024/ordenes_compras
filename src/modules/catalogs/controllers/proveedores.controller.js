import {
  createProveedor,
  deactivateProveedor,
  getProveedor,
  listProveedores,
  proveedoresOpciones,
  updateProveedor,
  subirAnexoProveedor,
  obtenerAnexoProveedor,
  eliminarAnexoProveedor
} from '../services/proveedores.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'
import { enviarDescarga } from '../../compras/services/adjuntos.service.js'
import { ValidationError } from '../../../shared/utils/CustomError.js'

export const proveedoresController = {
  async opciones(_req, res) {
    return success(res, await proveedoresOpciones())
  },

  async list(req, res) {
    const { rows, count, page, limit } = await listProveedores(req.query)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getProveedor(req.params.id))
  },

  async create(req, res) {
    return created(
      res,
      await createProveedor(req.body, req.currentUser.id),
      'Proveedor creado exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateProveedor(req.params.id, req.body, req.currentUser.id),
      'Proveedor actualizado correctamente'
    )
  },

  async subirAnexo(req, res) {
    const crudo = req.files?.archivo
    const archivo = Array.isArray(crudo) ? crudo[0] : crudo
    if (!archivo) throw new ValidationError('Debe enviar un archivo')
    return updated(
      res,
      await subirAnexoProveedor(req.params.id, archivo, req.currentUser.id),
      'Anexo registrado'
    )
  },

  async descargarAnexo(req, res) {
    return enviarDescarga(res, await obtenerAnexoProveedor(req.params.id), {
      inline: req.query.inline !== '0'
    })
  },

  async eliminarAnexo(req, res) {
    return updated(
      res,
      await eliminarAnexoProveedor(req.params.id, req.currentUser.id),
      'Anexo eliminado'
    )
  },

  async remove(req, res) {
    await deactivateProveedor(req.params.id, req.currentUser.id)
    return removed(res, 'Proveedor desactivado correctamente')
  }
}
