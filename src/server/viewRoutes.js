import { authenticate } from '../shared/middleware/authMiddleware.js'
import { loadActiveUser } from '../shared/middleware/loadActiveUser.js'
import { loadViewPermisos } from '../shared/middleware/loadViewPermisos.js'
import {
  requireAnyViewPermission,
  requireViewPermission
} from '../shared/middleware/requireViewPermission.js'

export function registerViewRoutes(app) {
  app.get('/app', authenticate, loadActiveUser, loadViewPermisos, (req, res) => {
    res.render('app/landing', {
      usuario: req.user,
      viewPermisos: req.viewPermisos,
      current: '/app'
    })
  })

  const viewRoute = (path, permiso, view) => {
    app.get(
      path,
      authenticate,
      loadActiveUser,
      loadViewPermisos,
      Array.isArray(permiso) ? requireAnyViewPermission(permiso) : requireViewPermission(permiso),
      (req, res) => {
        res.render(view, { usuario: req.user, viewPermisos: req.viewPermisos, current: path })
      }
    )
  }

  viewRoute('/app/usuarios', 'usuarios:gestionar', 'app/usuarios')
  viewRoute('/app/roles', 'roles:gestionar', 'app/roles')
  viewRoute('/app/permisos', 'permisos:gestionar', 'app/permisos')
  viewRoute('/app/proveedores', 'proveedores:gestionar', 'app/proveedores')
  viewRoute('/app/productos', 'productos:gestionar', 'app/productos')
  viewRoute('/app/servicios', 'servicios:gestionar', 'app/servicios')
  viewRoute('/app/unidades-medida', 'unidades_medida:gestionar', 'app/unidades-medida')
  viewRoute('/app/almacenes', 'almacenes:gestionar', 'app/almacenes')
  viewRoute('/app/centros-costos', 'centros_costos:gestionar', 'app/centros-costos')
  viewRoute('/app/condiciones-pago', 'condiciones_pago:gestionar', 'app/condiciones-pago')
  viewRoute('/app/metodos-pago', 'metodos_pago:gestionar', 'app/metodos-pago')
  viewRoute('/app/monedas', 'monedas:gestionar', 'app/monedas')
  viewRoute('/app/temporadas', 'temporadas:gestionar', 'app/temporadas')
  viewRoute('/app/regimenes-fiscales', 'regimenes:gestionar', 'app/regimenes-fiscales')
  viewRoute('/app/empresas', 'empresas:gestionar', 'app/empresas')
  viewRoute('/app/solicitudes', ['solicitudes:gestionar', 'solicitudes:aprobar'], 'app/solicitudes')
  viewRoute(
    '/app/cotizaciones',
    ['cotizaciones:gestionar', 'cotizaciones:seleccionar'],
    'app/cotizaciones'
  )
  viewRoute('/app/presupuestos', 'presupuestos:gestionar', 'app/presupuestos')
  viewRoute('/app/ordenes', ['ordenes:gestionar', 'ordenes:aprobar'], 'app/ordenes')
  viewRoute('/app/recepciones', 'recepciones:gestionar', 'app/recepciones')
  viewRoute('/app/facturas', ['facturas:gestionar', 'facturas:aprobar'], 'app/facturas')
  viewRoute('/app/inventario', 'inventario:gestionar', 'app/inventario')
  viewRoute(
    '/app/inventario-solicitudes',
    ['inventario:solicitar', 'inventario:gestionar'],
    'app/inventario-solicitudes'
  )
  viewRoute('/app/pagos', 'pagos:gestionar', 'app/pagos')
}
