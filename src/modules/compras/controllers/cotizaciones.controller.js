import {
  createCotizacion,
  deleteCotizacion,
  getCotizacion,
  listCotizaciones,
  nuevaVersionCotizacion,
  rechazarCotizacion,
  recibirCotizacion,
  seleccionarCotizacion,
  solicitudesOpciones,
  updateCotizacion
} from '../services/cotizaciones.service.js'
import { created, paginated, removed, success, updated } from '../../../shared/utils/response.js'

export const cotizacionesController = {
  async list(req, res) {
    const { rows, count, page, limit } = await listCotizaciones(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async getOne(req, res) {
    return success(res, await getCotizacion(req.params.id, req.currentUser.id))
  },

  async create(req, res) {
    return created(
      res,
      await createCotizacion(req.body, req.currentUser.id),
      'Cotización creada exitosamente'
    )
  },

  async update(req, res) {
    return updated(
      res,
      await updateCotizacion(req.params.id, req.body, req.currentUser.id),
      'Cotización actualizada correctamente'
    )
  },

  async remove(req, res) {
    await deleteCotizacion(req.params.id, req.currentUser.id)
    return removed(res, 'Cotización eliminada correctamente')
  },

  async seleccionar(req, res) {
    return updated(
      res,
      await seleccionarCotizacion(req.params.id, req.currentUser.id),
      'Cotización seleccionada'
    )
  },

  async rechazar(req, res) {
    return updated(
      res,
      await rechazarCotizacion(req.params.id, req.currentUser.id),
      'Cotización rechazada'
    )
  },

  async recibir(req, res) {
    return updated(
      res,
      await recibirCotizacion(req.params.id, req.currentUser.id),
      'Cotización recibida'
    )
  },

  async nuevaVersion(req, res) {
    return created(
      res,
      await nuevaVersionCotizacion(req.params.id, req.currentUser.id),
      'Nueva versión creada'
    )
  },

  async solicitudesOpciones(req, res) {
    return success(res, await solicitudesOpciones(req.currentUser.id))
  }
}
