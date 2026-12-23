import { Usuario } from '../models/usuarios.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Modulo } from '../models/modulos.js'
import { Accion } from '../models/acciones.js'
import { PermisoAccion } from '../models/permiso_acciones.js'
import { Proveedor } from '../models/proveedores.js'
import { Producto } from '../models/productos.js'
import { Servicio } from '../models/servicios.js'
import { Almacen } from '../models/almacenes.js'
import { CentroCosto } from '../models/centros_costos.js'
import { CondicionPago } from '../models/condiciones_pago.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { MetodoPagoClaveSat } from '../models/metodos_pago_claves_sat.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { ProveedorProducto } from '../models/proveedor_productos.js'
import { ProveedorServicio } from '../models/proveedor_servicios.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { ConceptoSolicitud } from '../models/conceptos_solicituds.js'
import { ConceptoSolicitudImpuesto } from '../models/conceptos_solicitud_impuestos.js'
import { Temporada } from '../models/temporadas.js'
import { RegimenFiscal } from '../models/regimenes_fiscales.js'
import { SolicitudAprobacion } from '../models/solicitud_aprobaciones.js'
import { Cotizacion } from '../models/cotizaciones.js'
import { ConceptoCotizacion } from '../models/conceptos_cotizacion.js'
import { ConceptoCotizacionImpuesto } from '../models/conceptos_cotizacion_impuestos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { MovimientoPresupuesto } from '../models/movimientos_presupuesto.js'
import { DistribucionCentroCosto } from '../models/distribuciones_centro_costo.js'
import { OrdenCompra } from '../models/ordenes_compra.js'
import { OrdenAprobacion } from '../models/orden_aprobaciones.js'
import { ConceptoOrdenCompra } from '../models/conceptos_orden_compra.js'
import { ConceptoOrdenImpuesto } from '../models/conceptos_orden_impuestos.js'
import { Recepcion } from '../models/recepciones.js'
import { ConceptoRecepcion } from '../models/conceptos_recepcion.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'
import { ConceptoFactura } from '../models/conceptos_factura.js'
import { ConceptoFacturaImpuesto } from '../models/conceptos_factura_impuestos.js'
import { MovimientoInventario } from '../models/movimientos_inventario.js'
import { InventarioExistencia } from '../models/inventario_existencias.js'
import { SolicitudInventario } from '../models/solicitudes_inventario.js'
import { SolicitudInventarioDetalle } from '../models/solicitudes_inventario_detalle.js'
import { Pago } from '../models/pagos.js'
import { AplicacionPago } from '../models/aplicaciones_pago.js'
import { FacturaDocumento } from '../models/factura_documentos.js'
import { OrdenDocumento } from '../models/orden_documentos.js'
import { PagoDocumento } from '../models/pago_documentos.js'

import logger from '../shared/utils/logger.js'

let associationsReady = false

export function setupAssociations() {
  if (associationsReady) return

  Rol.hasMany(Usuario, { foreignKey: 'rol_id', as: 'usuarios' })
  Usuario.belongsTo(Rol, { foreignKey: 'rol_id', as: 'rol' })

  Usuario.belongsToMany(Empresa, {
    through: { model: UsuarioEmpresa, attributes: [] },
    foreignKey: 'usuario_id',
    otherKey: 'empresa_id',
    as: 'empresas'
  })
  Empresa.belongsToMany(Usuario, {
    through: { model: UsuarioEmpresa, attributes: [] },
    foreignKey: 'empresa_id',
    otherKey: 'usuario_id',
    as: 'usuarios'
  })

  Rol.belongsToMany(Permiso, {
    through: { model: RolPermiso, attributes: [] },
    foreignKey: 'rol_id',
    otherKey: 'permiso_id',
    as: 'permisos'
  })
  Permiso.belongsToMany(Rol, {
    through: { model: RolPermiso, attributes: [] },
    foreignKey: 'permiso_id',
    otherKey: 'rol_id',
    as: 'roles'
  })

  Permiso.hasMany(PermisoAccion, { foreignKey: 'permiso_id', as: 'permisoAcciones' })
  PermisoAccion.belongsTo(Permiso, { foreignKey: 'permiso_id', as: 'permiso' })
  PermisoAccion.belongsTo(Modulo, { foreignKey: 'modulo_id', as: 'modulo' })
  PermisoAccion.belongsTo(Accion, { foreignKey: 'accion_id', as: 'accion' })

  Modulo.hasMany(PermisoAccion, { foreignKey: 'modulo_id', as: 'permisoAcciones' })
  Accion.hasMany(PermisoAccion, { foreignKey: 'accion_id', as: 'permisoAcciones' })

  // Catálogos
  Proveedor.belongsTo(CondicionPago, { foreignKey: 'condicion_pago_id', as: 'condicionPago' })
  CondicionPago.hasMany(Proveedor, { foreignKey: 'condicion_pago_id', as: 'proveedores' })
  Proveedor.belongsTo(RegimenFiscal, { foreignKey: 'regimen_fiscal_id', as: 'regimenFiscal' })
  RegimenFiscal.hasMany(Proveedor, { foreignKey: 'regimen_fiscal_id', as: 'proveedores' })
  Empresa.belongsTo(RegimenFiscal, { foreignKey: 'regimen_fiscal_id', as: 'regimenFiscal' })
  RegimenFiscal.hasMany(Empresa, { foreignKey: 'regimen_fiscal_id', as: 'empresas' })

  Producto.belongsTo(UnidadMedida, { foreignKey: 'unidad_medida_id', as: 'unidadMedida' })

  Servicio.belongsTo(UnidadMedida, { foreignKey: 'unidad_medida_id', as: 'unidadMedida' })

  Almacen.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })
  CentroCosto.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })

  Empresa.hasMany(Almacen, { foreignKey: 'empresa_id', as: 'almacenes' })
  Empresa.hasMany(CentroCosto, { foreignKey: 'empresa_id', as: 'centrosCostos' })

  ProveedorProducto.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' })
  ProveedorServicio.belongsTo(Servicio, { foreignKey: 'servicio_id', as: 'servicio' })

  // Solicitudes de compra
  SolicitudCompra.belongsTo(Usuario, { foreignKey: 'solicitante_id', as: 'solicitante' })
  SolicitudCompra.belongsTo(Usuario, { foreignKey: 'autorizado_por', as: 'autorizado' })
  SolicitudCompra.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })
  SolicitudCompra.belongsTo(CentroCosto, { foreignKey: 'centro_costo_id', as: 'centroCosto' })
  SolicitudCompra.belongsTo(Proveedor, { foreignKey: 'proveedor_id', as: 'proveedor' })
  SolicitudCompra.belongsTo(Temporada, { foreignKey: 'temporada_id', as: 'temporada' })
  SolicitudCompra.belongsTo(CondicionPago, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  })
  SolicitudCompra.belongsTo(MetodoPago, { foreignKey: 'metodo_pago_id', as: 'metodoPago' })
  MetodoPago.hasMany(SolicitudCompra, { foreignKey: 'metodo_pago_id', as: 'solicitudes' })
  SolicitudCompra.hasMany(ConceptoSolicitud, { foreignKey: 'solicitud_id', as: 'conceptos' })
  SolicitudCompra.hasMany(SolicitudAprobacion, { foreignKey: 'solicitud_id', as: 'aprobaciones' })
  ConceptoSolicitud.belongsTo(SolicitudCompra, { foreignKey: 'solicitud_id', as: 'solicitud' })
  ConceptoSolicitud.belongsTo(UnidadMedida, { foreignKey: 'unidad_medida_id', as: 'unidadMedida' })
  ConceptoSolicitud.hasMany(ConceptoSolicitudImpuesto, {
    foreignKey: 'concepto_solicitud_id',
    as: 'impuestosDetalle'
  })
  ConceptoSolicitudImpuesto.belongsTo(ConceptoSolicitud, {
    foreignKey: 'concepto_solicitud_id',
    as: 'conceptoSolicitud'
  })
  SolicitudAprobacion.belongsTo(SolicitudCompra, { foreignKey: 'solicitud_id', as: 'solicitud' })
  SolicitudAprobacion.belongsTo(Usuario, { foreignKey: 'aprobador_id', as: 'aprobador' })
  Usuario.hasMany(SolicitudCompra, { foreignKey: 'solicitante_id', as: 'solicitudes' })

  // Cotizaciones
  Cotizacion.belongsTo(SolicitudCompra, { foreignKey: 'solicitud_id', as: 'solicitud' })
  Cotizacion.belongsTo(Proveedor, { foreignKey: 'proveedor_id', as: 'proveedor' })
  Cotizacion.belongsTo(CondicionPago, { foreignKey: 'condicion_pago_id', as: 'condicionPago' })
  Cotizacion.belongsTo(Cotizacion, {
    foreignKey: 'cotizacion_anterior_id',
    targetKey: 'id',
    as: 'cotizacionAnterior'
  })
  Cotizacion.hasMany(Cotizacion, {
    foreignKey: 'cotizacion_anterior_id',
    sourceKey: 'id',
    as: 'cotizacionesHijas'
  })
  Cotizacion.hasMany(ConceptoCotizacion, { foreignKey: 'cotizacion_id', as: 'conceptos' })

  ConceptoCotizacion.belongsTo(Cotizacion, { foreignKey: 'cotizacion_id', as: 'cotizacion' })
  ConceptoCotizacion.belongsTo(ConceptoSolicitud, {
    foreignKey: 'concepto_solicitud_id',
    as: 'conceptoSolicitud'
  })
  ConceptoCotizacion.belongsTo(UnidadMedida, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  })
  ConceptoCotizacion.hasMany(ConceptoCotizacionImpuesto, {
    foreignKey: 'concepto_cotizacion_id',
    as: 'impuestosDetalle'
  })

  ConceptoCotizacionImpuesto.belongsTo(ConceptoCotizacion, {
    foreignKey: 'concepto_cotizacion_id',
    as: 'conceptoCotizacion'
  })

  // Presupuestos
  PresupuestoCentroCosto.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })
  PresupuestoCentroCosto.belongsTo(CentroCosto, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  })

  MovimientoPresupuesto.belongsTo(PresupuestoCentroCosto, {
    foreignKey: 'presupuesto_id',
    as: 'presupuesto'
  })
  MovimientoPresupuesto.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' })

  DistribucionCentroCosto.belongsTo(ConceptoSolicitud, {
    foreignKey: 'concepto_solicitud_id',
    as: 'concepto'
  })
  ConceptoSolicitud.hasMany(DistribucionCentroCosto, {
    foreignKey: 'concepto_solicitud_id',
    as: 'distribuciones'
  })
  DistribucionCentroCosto.belongsTo(CentroCosto, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  })
  DistribucionCentroCosto.belongsTo(Usuario, { foreignKey: 'created_by', as: 'creador' })

  // Órdenes de compra
  OrdenCompra.belongsTo(SolicitudCompra, { foreignKey: 'solicitud_id', as: 'solicitud' })
  OrdenCompra.belongsTo(Proveedor, { foreignKey: 'proveedor_id', as: 'proveedor' })
  OrdenCompra.belongsTo(Cotizacion, { foreignKey: 'cotizacion_id', as: 'cotizacion' })
  OrdenCompra.belongsTo(CondicionPago, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  })
  OrdenCompra.belongsTo(MetodoPago, { foreignKey: 'metodo_pago_id', as: 'metodoPago' })
  MetodoPago.hasMany(OrdenCompra, { foreignKey: 'metodo_pago_id', as: 'ordenes' })
  OrdenCompra.hasMany(OrdenAprobacion, { foreignKey: 'orden_compra_id', as: 'aprobaciones' })
  OrdenCompra.hasMany(ConceptoOrdenCompra, { foreignKey: 'orden_compra_id', as: 'conceptos' })

  OrdenAprobacion.belongsTo(OrdenCompra, { foreignKey: 'orden_compra_id', as: 'orden' })
  OrdenAprobacion.belongsTo(Usuario, { foreignKey: 'aprobador_id', as: 'aprobador' })

  ConceptoOrdenCompra.belongsTo(OrdenCompra, { foreignKey: 'orden_compra_id', as: 'orden' })
  ConceptoOrdenCompra.belongsTo(Cotizacion, { foreignKey: 'cotizacion_id', as: 'cotizacion' })
  ConceptoOrdenCompra.belongsTo(ConceptoCotizacion, {
    foreignKey: 'concepto_cotizacion_id',
    as: 'conceptoCotizacion'
  })
  ConceptoOrdenCompra.belongsTo(UnidadMedida, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  })
  ConceptoOrdenCompra.hasMany(ConceptoOrdenImpuesto, {
    foreignKey: 'concepto_orden_id',
    as: 'impuestosDetalle'
  })

  ConceptoOrdenImpuesto.belongsTo(ConceptoOrdenCompra, {
    foreignKey: 'concepto_orden_id',
    as: 'conceptoOrden'
  })
  ConceptoOrdenImpuesto.belongsTo(ConceptoCotizacionImpuesto, {
    foreignKey: 'concepto_cotizacion_impuesto_id',
    as: 'impuestoCotizacion'
  })

  // Facturas de proveedor
  FacturaProveedor.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })
  FacturaProveedor.belongsTo(Proveedor, { foreignKey: 'proveedor_id', as: 'proveedor' })
  FacturaProveedor.belongsTo(RegimenFiscal, {
    foreignKey: 'regimen_fiscal_emisor_id',
    as: 'regimenFiscalEmisor'
  })
  FacturaProveedor.belongsTo(RegimenFiscal, {
    foreignKey: 'regimen_fiscal_receptor_id',
    as: 'regimenFiscalReceptor'
  })
  FacturaProveedor.belongsTo(OrdenCompra, { foreignKey: 'orden_compra_id', as: 'ordenCompra' })
  FacturaProveedor.belongsTo(CondicionPago, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  })
  FacturaProveedor.belongsTo(Usuario, { foreignKey: 'revisado_por', as: 'revisador' })
  FacturaProveedor.hasMany(ConceptoFactura, { foreignKey: 'factura_id', as: 'conceptos' })

  ConceptoFactura.belongsTo(FacturaProveedor, { foreignKey: 'factura_id', as: 'factura' })
  ConceptoFactura.belongsTo(ConceptoOrdenCompra, {
    foreignKey: 'concepto_orden_id',
    as: 'conceptoOrden'
  })
  ConceptoFactura.belongsTo(ConceptoOrdenImpuesto, {
    foreignKey: 'concepto_orden_impuesto_id',
    as: 'conceptoOrdenImpuesto'
  })
  ConceptoFactura.hasMany(ConceptoFacturaImpuesto, {
    foreignKey: 'concepto_factura_id',
    as: 'impuestosDetalle'
  })

  ConceptoFacturaImpuesto.belongsTo(ConceptoFactura, {
    foreignKey: 'concepto_factura_id',
    as: 'concepto'
  })
  ConceptoFacturaImpuesto.belongsTo(ConceptoOrdenImpuesto, {
    foreignKey: 'concepto_orden_impuesto_id',
    as: 'conceptoOrdenImpuesto'
  })

  // Recepciones de compra
  Recepcion.belongsTo(OrdenCompra, { foreignKey: 'orden_compra_id', as: 'orden' })
  Recepcion.belongsTo(Almacen, { foreignKey: 'almacen_id', as: 'almacen' })
  Recepcion.belongsTo(Usuario, { foreignKey: 'recibido_por', as: 'recibidoPor' })
  Recepcion.hasMany(ConceptoRecepcion, { foreignKey: 'recepcion_id', as: 'conceptos' })
  OrdenCompra.hasMany(Recepcion, { foreignKey: 'orden_compra_id', as: 'recepciones' })

  ConceptoRecepcion.belongsTo(Recepcion, { foreignKey: 'recepcion_id', as: 'recepcion' })
  ConceptoRecepcion.belongsTo(OrdenCompra, { foreignKey: 'orden_compra_id', as: 'orden' })
  ConceptoRecepcion.belongsTo(ConceptoOrdenCompra, {
    foreignKey: 'concepto_orden_id',
    as: 'conceptoOrden'
  })
  OrdenCompra.hasMany(ConceptoRecepcion, {
    foreignKey: 'orden_compra_id',
    as: 'conceptosRecepcion'
  })

  // Inventario (entradas desde recepcion + ajustes manuales)
  MovimientoInventario.belongsTo(Almacen, { foreignKey: 'almacen_id', as: 'almacen' })
  MovimientoInventario.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' })
  MovimientoInventario.belongsTo(ConceptoRecepcion, {
    foreignKey: 'concepto_recepcion_id',
    as: 'conceptoRecepcion'
  })
  MovimientoInventario.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' })
  MovimientoInventario.belongsTo(CentroCosto, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  })
  Almacen.hasMany(MovimientoInventario, { foreignKey: 'almacen_id', as: 'movimientosInventario' })
  Producto.hasMany(MovimientoInventario, { foreignKey: 'producto_id', as: 'movimientosInventario' })
  ConceptoRecepcion.hasOne(MovimientoInventario, {
    foreignKey: 'concepto_recepcion_id',
    as: 'movimientoInventario'
  })

  InventarioExistencia.belongsTo(Almacen, { foreignKey: 'almacen_id', as: 'almacen' })
  InventarioExistencia.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' })
  Almacen.hasMany(InventarioExistencia, { foreignKey: 'almacen_id', as: 'existencias' })
  Producto.hasMany(InventarioExistencia, { foreignKey: 'producto_id', as: 'existencias' })

  // Solicitudes internas de inventario (flujo B)
  SolicitudInventario.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })
  SolicitudInventario.belongsTo(Almacen, { foreignKey: 'almacen_origen_id', as: 'almacenOrigen' })
  SolicitudInventario.belongsTo(Almacen, { foreignKey: 'almacen_destino_id', as: 'almacenDestino' })
  SolicitudInventario.belongsTo(CentroCosto, { foreignKey: 'centro_costo_id', as: 'centroCosto' })
  SolicitudInventario.belongsTo(Usuario, { foreignKey: 'solicitante_id', as: 'solicitante' })
  SolicitudInventario.belongsTo(Usuario, { foreignKey: 'decidido_por', as: 'decididoPor' })
  SolicitudInventario.belongsTo(Usuario, { foreignKey: 'despachado_por', as: 'despachadoPor' })
  SolicitudInventario.belongsTo(Usuario, { foreignKey: 'recibido_por', as: 'recibidoPor' })
  SolicitudInventario.hasMany(SolicitudInventarioDetalle, {
    foreignKey: 'solicitud_id',
    as: 'detalles'
  })
  SolicitudInventarioDetalle.belongsTo(SolicitudInventario, {
    foreignKey: 'solicitud_id',
    as: 'solicitud'
  })
  SolicitudInventarioDetalle.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' })
  SolicitudInventarioDetalle.hasMany(MovimientoInventario, {
    foreignKey: 'solicitud_inventario_detalle_id',
    as: 'movimientos'
  })
  MovimientoInventario.belongsTo(SolicitudInventarioDetalle, {
    foreignKey: 'solicitud_inventario_detalle_id',
    as: 'solicitudDetalle'
  })

  // Pagos / cuentas por pagar
  Pago.belongsTo(MetodoPago, { foreignKey: 'metodo_pago_id', as: 'metodoPago' })
  MetodoPago.hasMany(Pago, { foreignKey: 'metodo_pago_id', as: 'pagos' })
  MetodoPago.hasMany(MetodoPagoClaveSat, { foreignKey: 'metodo_pago_id', as: 'clavesSat' })
  MetodoPagoClaveSat.belongsTo(MetodoPago, { foreignKey: 'metodo_pago_id', as: 'metodoPago' })
  Pago.belongsTo(Empresa, { foreignKey: 'empresa_id', as: 'empresa' })
  Pago.belongsTo(Proveedor, { foreignKey: 'proveedor_id', as: 'proveedor' })
  Pago.belongsTo(Usuario, { foreignKey: 'procesado_por', as: 'procesadoPor' })
  Pago.belongsTo(Usuario, { foreignKey: 'cancelado_por', as: 'canceladoPor' })
  Pago.belongsTo(Usuario, { foreignKey: 'created_by', as: 'creadoPor' })
  Pago.hasMany(AplicacionPago, { foreignKey: 'pago_id', as: 'aplicaciones' })
  AplicacionPago.belongsTo(Pago, { foreignKey: 'pago_id', as: 'pago' })
  AplicacionPago.belongsTo(FacturaProveedor, { foreignKey: 'factura_id', as: 'factura' })
  AplicacionPago.belongsTo(Usuario, { foreignKey: 'created_by', as: 'creador' })
  FacturaProveedor.hasMany(AplicacionPago, { foreignKey: 'factura_id', as: 'aplicacionesPago' })

  // Adjuntos de factura (PDF / XML opcional)
  FacturaProveedor.hasMany(FacturaDocumento, { foreignKey: 'factura_id', as: 'documentos' })
  FacturaDocumento.belongsTo(FacturaProveedor, { foreignKey: 'factura_id', as: 'factura' })
  FacturaDocumento.belongsTo(Usuario, { foreignKey: 'created_by', as: 'creadoPor' })

  // Adjuntos de orden y pago (mismo patron que factura)
  OrdenCompra.hasMany(OrdenDocumento, { foreignKey: 'orden_compra_id', as: 'documentos' })
  OrdenDocumento.belongsTo(OrdenCompra, { foreignKey: 'orden_compra_id', as: 'orden' })
  OrdenDocumento.belongsTo(Usuario, { foreignKey: 'created_by', as: 'creadoPor' })
  Pago.hasMany(PagoDocumento, { foreignKey: 'pago_id', as: 'documentos' })
  PagoDocumento.belongsTo(Pago, { foreignKey: 'pago_id', as: 'pago' })
  PagoDocumento.belongsTo(Usuario, { foreignKey: 'created_by', as: 'creadoPor' })

  associationsReady = true
  logger.info('✔ Asociaciones configuradas correctamente')
}
