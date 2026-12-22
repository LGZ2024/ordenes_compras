import {
  listExistencias,
  listMovimientos,
  registrarAjuste,
  registrarEntrada,
  registrarMerma,
  registrarMovimientoDirectoLote,
  registrarSalida,
  registrarTraspasoDirecto
} from '../services/inventario.service.js'
import { created, paginated } from '../../../shared/utils/response.js'

export const inventarioController = {
  async existencias(req, res) {
    const { rows, count, page, limit } = await listExistencias(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async movimientos(req, res) {
    const { rows, count, page, limit } = await listMovimientos(req.query, req.currentUser.id)
    return paginated(res, rows, count, page, limit)
  },

  async salida(req, res) {
    return created(
      res,
      await registrarSalida(req.body, req.currentUser.id),
      'Salida registrada exitosamente'
    )
  },

  async ajuste(req, res) {
    return created(
      res,
      await registrarAjuste(req.body, req.currentUser.id),
      'Ajuste registrado exitosamente'
    )
  },

  async entrada(req, res) {
    return created(
      res,
      await registrarEntrada(req.body, req.currentUser.id),
      'Entrada registrada exitosamente'
    )
  },

  async merma(req, res) {
    return created(
      res,
      await registrarMerma(req.body, req.currentUser.id),
      'Merma registrada exitosamente'
    )
  },

  async movimientoDirecto(req, res) {
    return created(
      res,
      await registrarMovimientoDirectoLote(req.body, req.currentUser.id),
      'Movimiento registrado exitosamente'
    )
  },

  async traspasoDirecto(req, res) {
    return created(
      res,
      await registrarTraspasoDirecto(req.body, req.currentUser.id),
      'Traspaso realizado exitosamente'
    )
  }
}
