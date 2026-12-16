import { Router } from 'express'
import { listMovimientos, getMovimiento } from '../services/presupuestos.service.js'

const router = Router()

// GET /api/movimientos - Listar movimientos con paginación y filtros
router.get('/', async (req, res) => {
  try {
    const result = await listMovimientos(
      req.query.page,
      req.query.limit,
      req.query.factura_id,
      req.query.orden_compra_id,
      req.query.tipo_movimiento,
      req.query.estado,
      req.query.fecha_desde,
      req.query.fecha_hasta,
      req.query.order_by,
      req.query.sort_dir
    )
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/movimientos/:id - Obtener movimiento por ID
router.get('/:id', async (req, res) => {
  try {
    const movimiento = await getMovimiento(req.params.id)
    if (!movimiento) {
      return res.status(404).json({ message: 'Movimiento no encontrado' })
    }
    res.json(movimiento)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
