import { Router } from 'express'
import { empresasOpciones } from '../services/empresas.opciones.service.js'
import { authenticate } from '../../../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requireAnyPermission } from '../../../shared/middleware/requireAnyPermission.js'
import { success } from '../../../shared/utils/response.js'

export const empresasOpcionesRouter = Router()

empresasOpcionesRouter.use(authenticate, loadActiveUser)
empresasOpcionesRouter.get(
  '/opciones',
  requireAnyPermission([
    'productos:gestionar',
    'servicios:gestionar',
    'almacenes:gestionar',
    'centros_costos:gestionar',
    'solicitudes:gestionar',
    'presupuestos:gestionar',
    'inventario:gestionar',
    'inventario:solicitar',
    'pagos:gestionar',
    'cotizaciones:gestionar',
    'ordenes:gestionar',
    'ordenes:aprobar',
    'recepciones:gestionar',
    'facturas:gestionar',
    'facturas:aprobar'
  ]),
  async (req, res) => {
    return success(res, await empresasOpciones(req.currentUser.id))
  }
)
