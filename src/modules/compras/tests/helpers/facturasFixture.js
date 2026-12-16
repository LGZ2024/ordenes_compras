import sequelize from '../../../../db/db.js'
import { setupAssociations } from '../../../../config/modelAssociations.js'
import { cleanupFixtures } from '../../../users/tests/helpers/cleanup.js'
import { registrarMovimiento } from '../../services/presupuestos.service.js'
import { Empresa } from '../../../../models/empresas.js'
import { CentroCosto } from '../../../../models/centros_costos.js'
import { UnidadMedida } from '../../../../models/unidades_medidas.js'
import { Producto } from '../../../../models/productos.js'
import { Proveedor } from '../../../../models/proveedores.js'
import { Usuario } from '../../../../models/usuarios.js'
import { Rol } from '../../../../models/roles.js'
import { Permiso } from '../../../../models/permisos.js'
import { RolPermiso } from '../../../../models/rol_permisos.js'
import { UsuarioEmpresa } from '../../../../models/usuario_empresas.js'
import { SolicitudCompra } from '../../../../models/solicitudes_compras.js'
import { ConceptoSolicitud } from '../../../../models/conceptos_solicituds.js'
import { Cotizacion } from '../../../../models/cotizaciones.js'
import { ConceptoCotizacion } from '../../../../models/conceptos_cotizacion.js'
import { ConceptoCotizacionImpuesto } from '../../../../models/conceptos_cotizacion_impuestos.js'
import { DistribucionCentroCosto } from '../../../../models/distribuciones_centro_costo.js'
import { OrdenCompra } from '../../../../models/ordenes_compra.js'
import { ConceptoOrdenCompra } from '../../../../models/conceptos_orden_compra.js'
import { ConceptoOrdenImpuesto } from '../../../../models/conceptos_orden_impuestos.js'
import { Recepcion } from '../../../../models/recepciones.js'
import { ConceptoRecepcion } from '../../../../models/conceptos_recepcion.js'
import { PresupuestoCentroCosto } from '../../../../models/presupuestos_centro_costo.js'

const round4 = (value) => Math.round(Number(value) * 10000) / 10000
const round2 = (value) => Math.round(Number(value) * 100) / 100

const makeUser = async (nombre, permisos, empresaIds, suffix) => {
  const rol = await Rol.create({ nombre: `fac-rol-${nombre}-${suffix}` })
  for (const nombrePermiso of permisos) {
    const [permiso] = await Permiso.findOrCreate({ where: { nombre: nombrePermiso } })
    await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
  }
  const usuario = await Usuario.create({
    nombre_completo: `fac-${nombre}`,
    usuario: `fac-${nombre}-${suffix}`,
    password: 'Secret123!',
    rol_id: rol.id
  })
  for (const empresaId of empresaIds) {
    await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id: empresaId })
  }
  return usuario
}

export async function crearFixtureFacturas({
  estadoOrden = 'completada',
  cantidadOrdenada = 10,
  cantidadRecibida = 10,
  montoPresupuesto = 100000
} = {}) {
  setupAssociations()
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`
  const prefix = 'fac-'

  const empresa = await Empresa.create({ nombre: `${prefix}Emp ${suffix}` })
  const empresaB = await Empresa.create({ nombre: `${prefix}Emp B ${suffix}` })
  const centro = await CentroCosto.create({
    empresa_id: empresa.id,
    clave: `fac-${suffix.slice(-10)}`,
    nombre: `${prefix}Centro ${suffix}`
  })
  const unidad = await UnidadMedida.create({
    codigo: `fac-${suffix.slice(-12)}`,
    nombre: `${prefix}Unidad ${suffix}`
  })
  const producto = await Producto.create({
    empresa_id: empresa.id,
    nombre: `${prefix}Prod ${suffix}`,
    clasificacion: 'P',
    unidad_medida_id: unidad.id
  })
  const proveedor = await Proveedor.create({ razon_social: `${prefix}Prov ${suffix}` })

  const admin = await makeUser(
    'admin',
    [
      'facturas:gestionar',
      'facturas:aprobar',
      'ordenes:gestionar',
      'ordenes:aprobar',
      'recepciones:gestionar',
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar',
      'presupuestos:gestionar'
    ],
    [empresa.id],
    suffix
  )
  const gestion = await makeUser('gestion', ['facturas:gestionar'], [empresa.id], suffix)
  const aprobador = await makeUser('aprobador', ['facturas:aprobar'], [empresa.id], suffix)
  const sinPermiso = await makeUser('sinpermiso', [], [empresa.id], suffix)
  const ajeno = await makeUser(
    'ajeno',
    ['facturas:gestionar', 'facturas:aprobar'],
    [empresaB.id],
    suffix
  )

  const solicitud = await SolicitudCompra.create({
    folio: `SOL-${prefix}${suffix}`,
    fecha_solicitud: '2026-12-10',
    fecha_requerida: '2026-12-15',
    solicitante_id: admin.id,
    empresa_id: empresa.id,
    centro_costo_id: centro.id,
    tipo: 'material',
    descripcion: `${prefix}sol ${suffix}`,
    justificacion: 'fixture facturas',
    estado: 'orden_generada',
    created_by: admin.id
  })

  const conceptoSolicitud = await ConceptoSolicitud.create({
    solicitud_id: solicitud.id,
    descripcion: `${prefix}renglon 1 ${suffix}`,
    tipo_concepto: 'producto',
    producto_id: producto.id,
    cantidad: cantidadOrdenada,
    unidad_medida_id: unidad.id,
    precio_estimado: 100,
    created_by: admin.id
  })
  const conceptoSolicitud2 = await ConceptoSolicitud.create({
    solicitud_id: solicitud.id,
    descripcion: `${prefix}renglon 2 ${suffix}`,
    tipo_concepto: 'producto',
    producto_id: producto.id,
    cantidad: 2,
    unidad_medida_id: unidad.id,
    precio_estimado: 50,
    created_by: admin.id
  })
  await DistribucionCentroCosto.create({
    concepto_solicitud_id: conceptoSolicitud.id,
    centro_costo_id: centro.id,
    porcentaje: 100,
    created_by: admin.id
  })
  await DistribucionCentroCosto.create({
    concepto_solicitud_id: conceptoSolicitud2.id,
    centro_costo_id: centro.id,
    porcentaje: 100,
    created_by: admin.id
  })

  const cotizacion = await Cotizacion.create({
    solicitud_id: solicitud.id,
    proveedor_id: proveedor.id,
    fecha_cotizacion: '2026-12-10',
    fecha_vigencia: '2027-01-10',
    moneda: 'MXN',
    tipo_cambio_mxn: 1,
    subtotal: 1100,
    impuestos: 176,
    retenciones: 0,
    total: 1276,
    estado: 'seleccionada',
    created_by: admin.id
  })

  const conceptoCotizacion = await ConceptoCotizacion.create({
    cotizacion_id: cotizacion.id,
    concepto_solicitud_id: conceptoSolicitud.id,
    descripcion: `${prefix}cot 1 ${suffix}`,
    tipo_concepto: 'producto',
    producto_id: producto.id,
    unidad_medida_id: unidad.id,
    cantidad: cantidadOrdenada,
    precio_unitario: 100,
    impuestos: round4(cantidadOrdenada * 100 * 0.16),
    retenciones: 0,
    total: round4(cantidadOrdenada * 100 * 1.16),
    created_by: admin.id
  })
  const conceptoCotizacion2 = await ConceptoCotizacion.create({
    cotizacion_id: cotizacion.id,
    concepto_solicitud_id: conceptoSolicitud2.id,
    descripcion: `${prefix}cot 2 ${suffix}`,
    tipo_concepto: 'producto',
    producto_id: producto.id,
    unidad_medida_id: unidad.id,
    cantidad: 2,
    precio_unitario: 50,
    impuestos: 16,
    retenciones: 0,
    total: 116,
    created_by: admin.id
  })
  const impuestoCotizacion = await ConceptoCotizacionImpuesto.create({
    concepto_cotizacion_id: conceptoCotizacion.id,
    codigo_impuesto: 'IVA',
    tipo_impuesto: 'traslado',
    tipo_factor: 'tasa',
    tasa_cuota: 16,
    base: round4(cantidadOrdenada * 100),
    importe: round4(cantidadOrdenada * 100 * 0.16)
  })
  const impuestoCotizacion2 = await ConceptoCotizacionImpuesto.create({
    concepto_cotizacion_id: conceptoCotizacion2.id,
    codigo_impuesto: 'IVA',
    tipo_impuesto: 'traslado',
    tipo_factor: 'tasa',
    tasa_cuota: 16,
    base: 100,
    importe: 16
  })

  const subtotalOrden = round4(cantidadOrdenada * 100 + 100)
  const impuestosOrden = round4(cantidadOrdenada * 16 + 16)
  const orden = await OrdenCompra.create({
    folio: `OC-${prefix}${suffix}`,
    solicitud_id: solicitud.id,
    proveedor_id: proveedor.id,
    cotizacion_id: cotizacion.id,
    fecha_orden: '2026-12-11',
    subtotal: subtotalOrden,
    impuestos: impuestosOrden,
    retenciones: 0,
    total: round4(subtotalOrden + impuestosOrden),
    moneda: 'MXN',
    tipo_cambio_mxn: 1,
    estado: estadoOrden,
    elaborado_por: admin.id,
    cotizacion_orden_activa: cotizacion.id,
    created_by: admin.id
  })

  const conceptoOrden = await ConceptoOrdenCompra.create({
    orden_compra_id: orden.id,
    cotizacion_id: cotizacion.id,
    concepto_cotizacion_id: conceptoCotizacion.id,
    descripcion: `${prefix}oc 1 ${suffix}`,
    tipo_concepto: 'producto',
    producto_id: producto.id,
    cantidad: cantidadOrdenada,
    unidad_medida_id: unidad.id,
    precio_unitario: 100,
    impuestos: round4(cantidadOrdenada * 16),
    retenciones: 0,
    total: round4(cantidadOrdenada * 116),
    created_by: admin.id
  })
  const conceptoOrden2 = await ConceptoOrdenCompra.create({
    orden_compra_id: orden.id,
    cotizacion_id: cotizacion.id,
    concepto_cotizacion_id: conceptoCotizacion2.id,
    descripcion: `${prefix}oc 2 ${suffix}`,
    tipo_concepto: 'producto',
    producto_id: producto.id,
    cantidad: 2,
    unidad_medida_id: unidad.id,
    precio_unitario: 50,
    impuestos: 16,
    retenciones: 0,
    total: 116,
    created_by: admin.id
  })
  const impuestoOrden = await ConceptoOrdenImpuesto.create({
    concepto_orden_id: conceptoOrden.id,
    concepto_cotizacion_impuesto_id: impuestoCotizacion.id,
    codigo_impuesto: 'IVA',
    tipo_impuesto: 'traslado',
    tipo_factor: 'tasa',
    tasa_cuota: 16,
    base: round4(cantidadOrdenada * 100),
    importe: round4(cantidadOrdenada * 16)
  })
  const impuestoOrden2 = await ConceptoOrdenImpuesto.create({
    concepto_orden_id: conceptoOrden2.id,
    concepto_cotizacion_impuesto_id: impuestoCotizacion2.id,
    codigo_impuesto: 'IVA',
    tipo_impuesto: 'traslado',
    tipo_factor: 'tasa',
    tasa_cuota: 16,
    base: 100,
    importe: 16
  })

  const presupuesto = await PresupuestoCentroCosto.create({
    empresa_id: empresa.id,
    centro_costo_id: centro.id,
    anio: 2026,
    mes: 12,
    monto_asignado: montoPresupuesto,
    activo: true
  })

  let recepcion = null
  if (Number(cantidadRecibida) > 0) {
    recepcion = await Recepcion.create({
      orden_compra_id: orden.id,
      folio: `REC-${prefix}${suffix}`,
      fecha_recepcion: '2026-12-12',
      recibido_por: admin.id,
      estado: 'completa'
    })
    await ConceptoRecepcion.bulkCreate([
      {
        recepcion_id: recepcion.id,
        orden_compra_id: orden.id,
        concepto_orden_id: conceptoOrden.id,
        cantidad_recibida: cantidadRecibida,
        cantidad_rechazada: 0
      },
      {
        recepcion_id: recepcion.id,
        orden_compra_id: orden.id,
        concepto_orden_id: conceptoOrden2.id,
        cantidad_recibida: 2,
        cantidad_rechazada: 0
      }
    ])
  }

  await sequelize.transaction((transaction) =>
    registrarMovimiento(
      {
        presupuesto_id: presupuesto.id,
        tipo: 'comprometido',
        orden_compra_id: orden.id,
        entidad: 'orden',
        entidad_id: orden.id,
        monto: round2(Number(orden.total) * Number(orden.tipo_cambio_mxn)),
        usuario_id: admin.id,
        comentario: 'Fixture facturas'
      },
      transaction
    )
  )

  return {
    suffix,
    empresa,
    empresaB,
    centro,
    unidad,
    producto,
    proveedor,
    usuarioAdmin: admin,
    usuarioGestion: gestion,
    usuarioAprobador: aprobador,
    usuarioSinPermiso: sinPermiso,
    usuarioAjeno: ajeno,
    solicitud,
    conceptoSolicitud,
    conceptoSolicitud2,
    cotizacion,
    conceptoCotizacion,
    conceptoCotizacion2,
    conceptoOrden,
    conceptoOrden2,
    conceptosOrden: [conceptoOrden, conceptoOrden2],
    impuestoOrden,
    impuestoOrden2,
    orden,
    recepcion,
    presupuesto,
    cleanup: () => cleanupFixtures([prefix])
  }
}
