import { Op } from 'sequelize'
import { Usuario } from '../../../../models/usuarios.js'
import { Rol } from '../../../../models/roles.js'
import { Permiso } from '../../../../models/permisos.js'
import { Modulo } from '../../../../models/modulos.js'
import { Accion } from '../../../../models/acciones.js'
import { Empresa } from '../../../../models/empresas.js'
import { UsuarioEmpresa } from '../../../../models/usuario_empresas.js'
import { RolPermiso } from '../../../../models/rol_permisos.js'
import { PermisoAccion } from '../../../../models/permiso_acciones.js'
import { Producto } from '../../../../models/productos.js'
import { Servicio } from '../../../../models/servicios.js'
import { Almacen } from '../../../../models/almacenes.js'
import { CentroCosto } from '../../../../models/centros_costos.js'
import { Proveedor } from '../../../../models/proveedores.js'
import { RegimenFiscal } from '../../../../models/regimenes_fiscales.js'
import { Temporada } from '../../../../models/temporadas.js'
import { Moneda } from '../../../../models/monedas.js'
import { UnidadMedida } from '../../../../models/unidades_medidas.js'
import { ProveedorProducto } from '../../../../models/proveedor_productos.js'
import { ProveedorServicio } from '../../../../models/proveedor_servicios.js'
import { SolicitudCompra } from '../../../../models/solicitudes_compras.js'
import { HistorialEstado } from '../../../../models/historial_estados.js'
import { Cotizacion } from '../../../../models/cotizaciones.js'
import { ConceptoCotizacion } from '../../../../models/conceptos_cotizacion.js'
import { ConceptoCotizacionImpuesto } from '../../../../models/conceptos_cotizacion_impuestos.js'
import { PresupuestoCentroCosto } from '../../../../models/presupuestos_centro_costo.js'
import { MovimientoPresupuesto } from '../../../../models/movimientos_presupuesto.js'
import { OrdenCompra } from '../../../../models/ordenes_compra.js'
import { OrdenAprobacion } from '../../../../models/orden_aprobaciones.js'
import { ConceptoOrdenCompra } from '../../../../models/conceptos_orden_compra.js'
import { ConceptoOrdenImpuesto } from '../../../../models/conceptos_orden_impuestos.js'
import { Recepcion } from '../../../../models/recepciones.js'
import { ConceptoRecepcion } from '../../../../models/conceptos_recepcion.js'
import { FacturaProveedor } from '../../../../models/facturas_proveedor.js'
import { ConceptoFactura } from '../../../../models/conceptos_factura.js'
import { ConceptoFacturaImpuesto } from '../../../../models/conceptos_factura_impuestos.js'
import { MovimientoInventario } from '../../../../models/movimientos_inventario.js'
import { InventarioExistencia } from '../../../../models/inventario_existencias.js'
import { SolicitudInventario } from '../../../../models/solicitudes_inventario.js'
import { SolicitudInventarioDetalle } from '../../../../models/solicitudes_inventario_detalle.js'
import { Pago } from '../../../../models/pagos.js'
import { AplicacionPago } from '../../../../models/aplicaciones_pago.js'
import { FacturaDocumento } from '../../../../models/factura_documentos.js'
import { OrdenDocumento } from '../../../../models/orden_documentos.js'
import { PagoDocumento } from '../../../../models/pago_documentos.js'
import { ConceptoSolicitud } from '../../../../models/conceptos_solicituds.js'
import { ConceptoSolicitudImpuesto } from '../../../../models/conceptos_solicitud_impuestos.js'

const likeAny = (field, prefixes) => ({
  [Op.or]: prefixes.map((prefix) => ({ [field]: { [Op.like]: `${prefix}%` } }))
})

export async function cleanupFixtures(prefixes) {
  if (!prefixes?.length) return

  const usuarios = await Usuario.findAll({ where: likeAny('usuario', prefixes) })
  const roles = await Rol.findAll({ where: likeAny('nombre', prefixes) })
  const permisos = await Permiso.findAll({ where: likeAny('nombre', prefixes) })
  const modulos = await Modulo.findAll({ where: likeAny('nombre', prefixes) })
  const acciones = await Accion.findAll({ where: likeAny('nombre', prefixes) })
  const empresas = await Empresa.findAll({ where: likeAny('nombre', prefixes) })

  const usuarioIds = usuarios.map((usuario) => usuario.id)
  const rolIds = roles.map((rol) => rol.id)
  const permisoIds = permisos.map((permiso) => permiso.id)
  const moduloIds = modulos.map((modulo) => modulo.id)
  const accionIds = acciones.map((accion) => accion.id)
  const empresaIds = empresas.map((empresa) => empresa.id)

  // Solicitudes de prueba (paranoid): forzar borrado físico; historial sin FK se limpia aparte
  const solicitudes = await SolicitudCompra.findAll({
    where: likeAny('descripcion', prefixes),
    attributes: ['id'],
    paranoid: false
  })
  const solicitudIds = solicitudes.map((s) => s.id)
  if (solicitudIds.length) {
    // Órdenes y sus hijos ANTES que cotizaciones: conceptos_orden_impuestos
    // referencia conceptos_cotizacion_impuestos (FK RESTRICT)
    const ordenes = await OrdenCompra.findAll({
      where: { solicitud_id: solicitudIds },
      attributes: ['id'],
      paranoid: false
    })
    const ordenIds = ordenes.map((o) => o.id)
    if (ordenIds.length) {
      // Recepciones y líneas ANTES que conceptos_orden (FK RESTRICT conceptos_recepcion)
      const recepciones = await Recepcion.findAll({
        where: { orden_compra_id: ordenIds },
        attributes: ['id'],
        paranoid: false
      })
      const recepcionIds = recepciones.map((r) => r.id)
      if (recepcionIds.length) {
        // Movimientos de inventario primero (FK a conceptos_recepcion/productos/almacenes)
        const conceptosRec = await ConceptoRecepcion.findAll({
          where: { recepcion_id: recepcionIds },
          attributes: ['id']
        })
        if (conceptosRec.length) {
          await MovimientoInventario.destroy({
            where: { concepto_recepcion_id: conceptosRec.map((c) => c.id) }
          })
        }
        await ConceptoRecepcion.destroy({
          where: { recepcion_id: recepcionIds },
          force: true
        })
        await HistorialEstado.destroy({
          where: { entidad: 'recepcion', entidad_id: recepcionIds }
        })
        await Recepcion.destroy({ where: { id: recepcionIds }, force: true })
      }
      // Pagos y aplicaciones antes que facturas (FK aplicaciones.factura_id)
      if (empresaIds.length) {
        const pagos = await Pago.findAll({
          where: { empresa_id: empresaIds },
          attributes: ['id']
        })
        const pagoIds = pagos.map((p) => p.id)
        if (pagoIds.length) {
          await AplicacionPago.destroy({ where: { pago_id: pagoIds } })
          await HistorialEstado.destroy({ where: { entidad: 'pago', entidad_id: pagoIds } })
          await PagoDocumento.destroy({ where: { pago_id: pagoIds } })
          await Pago.destroy({ where: { id: pagoIds } })
        }
      }
      const facturas = await FacturaProveedor.findAll({
        where: { orden_compra_id: ordenIds },
        attributes: ['id']
      })
      const facturaIds = facturas.map((f) => f.id)
      if (facturaIds.length) {
        await FacturaDocumento.destroy({ where: { factura_id: facturaIds } })
        const conceptosFactura = await ConceptoFactura.findAll({
          where: { factura_id: facturaIds },
          attributes: ['id']
        })
        const conceptoFacturaIds = conceptosFactura.map((c) => c.id)
        if (conceptoFacturaIds.length) {
          await ConceptoFacturaImpuesto.destroy({
            where: { concepto_factura_id: conceptoFacturaIds },
            force: true
          })
          await ConceptoFactura.destroy({ where: { id: conceptoFacturaIds }, force: true })
        }
        await HistorialEstado.destroy({
          where: { entidad: 'factura_proveedor', entidad_uuid: facturaIds }
        })
        await FacturaProveedor.destroy({ where: { id: facturaIds }, force: true })
      }
      const conceptosOrden = await ConceptoOrdenCompra.findAll({
        where: { orden_compra_id: ordenIds },
        attributes: ['id'],
        paranoid: false
      })
      const conceptoOrdenIds = conceptosOrden.map((c) => c.id)
      await OrdenDocumento.destroy({ where: { orden_compra_id: ordenIds } })
      if (conceptoOrdenIds.length) {
        await ConceptoOrdenImpuesto.destroy({
          where: { concepto_orden_id: conceptoOrdenIds },
          force: true
        })
        await ConceptoOrdenCompra.destroy({
          where: { id: conceptoOrdenIds },
          force: true
        })
      }
      const aprobaciones = await OrdenAprobacion.findAll({
        where: { orden_compra_id: ordenIds },
        attributes: ['id']
      })
      if (aprobaciones.length) {
        await HistorialEstado.destroy({
          where: { entidad: 'orden_aprobacion', entidad_id: aprobaciones.map((a) => a.id) }
        })
      }
      await OrdenAprobacion.destroy({ where: { orden_compra_id: ordenIds } })
      // movimientos con orden_compra_id (compromiso) referencian la orden (FK RESTRICT)
      await MovimientoPresupuesto.destroy({ where: { orden_compra_id: ordenIds } })
      await HistorialEstado.destroy({
        where: { entidad: 'orden_compra', entidad_id: ordenIds }
      })
      await OrdenCompra.destroy({ where: { id: ordenIds }, force: true })
    }

    // Cotizaciones y sus hijos sin CASCADE: borrar en orden de profundidad
    const cotizaciones = await Cotizacion.findAll({
      where: { solicitud_id: solicitudIds },
      attributes: ['id', 'numero_version'],
      paranoid: false
    })
    const cotizacionIds = cotizaciones.map((c) => c.id)
    if (cotizacionIds.length) {
      const conceptos = await ConceptoCotizacion.findAll({
        where: { cotizacion_id: cotizacionIds },
        attributes: ['id'],
        paranoid: false
      })
      const conceptoIds = conceptos.map((c) => c.id)
      if (conceptoIds.length) {
        await ConceptoCotizacionImpuesto.destroy({
          where: { concepto_cotizacion_id: conceptoIds },
          force: true
        })
        await ConceptoCotizacion.destroy({ where: { id: conceptoIds }, force: true })
      }
      // Hijas antes que padres: FK autorreferenciada cotizacion_anterior_id RESTRICT
      const porVersionDesc = [...cotizaciones].sort(
        (a, b) => Number(b.numero_version || 1) - Number(a.numero_version || 1)
      )
      for (const cot of porVersionDesc) {
        await Cotizacion.destroy({ where: { id: cot.id }, force: true })
      }
      await HistorialEstado.destroy({ where: { entidad: 'cotizacion', entidad_id: cotizacionIds } })
    }
    await HistorialEstado.destroy({
      where: { entidad: 'solicitud', entidad_id: solicitudIds }
    })
    const conceptosSol = await ConceptoSolicitud.findAll({
      where: { solicitud_id: solicitudIds },
      attributes: ['id'],
      paranoid: false
    })
    if (conceptosSol.length) {
      await ConceptoSolicitudImpuesto.destroy({
        where: { concepto_solicitud_id: conceptosSol.map((c) => c.id) },
        force: true
      })
    }
    await SolicitudCompra.destroy({ where: { id: solicitudIds }, force: true })
  }

  // Filas de precio primero (FK a productos/servicios), luego sus proveedores
  const proveedores = await Proveedor.findAll({ where: likeAny('razon_social', prefixes) })
  const proveedorIds = proveedores.map((proveedor) => proveedor.id)
  if (proveedorIds.length) {
    await ProveedorProducto.destroy({ where: { proveedor_id: proveedorIds } })
    await ProveedorServicio.destroy({ where: { proveedor_id: proveedorIds } })
  }
  await RegimenFiscal.destroy({ where: likeAny('nombre', prefixes), force: true })

  // Pagos independientes de ordenes (fixtures directos) + facturas sembradas PAGX
  if (empresaIds.length) {
    const pagos = await Pago.findAll({
      where: { empresa_id: empresaIds },
      attributes: ['id']
    })
    const pagoIds = pagos.map((p) => p.id)
    if (pagoIds.length) {
      await AplicacionPago.destroy({ where: { pago_id: pagoIds } })
      await HistorialEstado.destroy({ where: { entidad: 'pago', entidad_id: pagoIds } })
      await PagoDocumento.destroy({ where: { pago_id: pagoIds } })
      await Pago.destroy({ where: { id: pagoIds } })
    }
    const facturasDirectas = await FacturaProveedor.findAll({
      where: { empresa_id: empresaIds, serie: { [Op.like]: 'PAGX%' } },
      attributes: ['id']
    })
    const facturaDirectaIds = facturasDirectas.map((f) => f.id)
    if (facturaDirectaIds.length) {
      await FacturaDocumento.destroy({ where: { factura_id: facturaDirectaIds } })
      await AplicacionPago.destroy({ where: { factura_id: facturaDirectaIds } })
      await HistorialEstado.destroy({
        where: { entidad: 'factura_proveedor', entidad_uuid: facturaDirectaIds }
      })
      await FacturaProveedor.destroy({ where: { id: facturaDirectaIds }, force: true })
    }
  }

  // Presupuestos y sus movimientos antes que centros/empresas (FK)
  if (empresaIds.length) {
    const presupuestos = await PresupuestoCentroCosto.findAll({
      where: { empresa_id: empresaIds },
      attributes: ['id']
    })
    const presupuestoIds = presupuestos.map((p) => p.id)
    if (presupuestoIds.length) {
      await MovimientoPresupuesto.destroy({ where: { presupuesto_id: presupuestoIds } })
      await PresupuestoCentroCosto.destroy({ where: { id: presupuestoIds } })
    }
  }

  // Solicitudes internas de inventario y su cadena antes que empresas/usuarios (FK)
  if (empresaIds.length) {
    const solicitudesInv = await SolicitudInventario.findAll({
      where: { empresa_id: empresaIds },
      attributes: ['id']
    })
    const solicitudInvIds = solicitudesInv.map((s) => s.id)
    if (solicitudInvIds.length) {
      const detallesInv = await SolicitudInventarioDetalle.findAll({
        where: { solicitud_id: solicitudInvIds },
        attributes: ['id']
      })
      if (detallesInv.length) {
        await MovimientoInventario.destroy({
          where: { solicitud_inventario_detalle_id: detallesInv.map((d) => d.id) }
        })
        await SolicitudInventarioDetalle.destroy({
          where: { solicitud_id: solicitudInvIds }
        })
      }
      await HistorialEstado.destroy({
        where: { entidad: 'solicitud_inventario', entidad_id: solicitudInvIds }
      })
      await SolicitudInventario.destroy({ where: { id: solicitudInvIds } })
    }
  }

  // Existencias y movimientos sueltos (ajustes) antes que productos/almacenes (FK)
  const productosInv = await Producto.findAll({
    where: likeAny('nombre', prefixes),
    attributes: ['id']
  })
  const almacenesInv = await Almacen.findAll({
    where: likeAny('nombre', prefixes),
    attributes: ['id']
  })
  const productoInvIds = productosInv.map((p) => p.id)
  const almacenInvIds = almacenesInv.map((a) => a.id)
  if (productoInvIds.length || almacenInvIds.length) {
    const condInv = []
    if (productoInvIds.length) condInv.push({ producto_id: productoInvIds })
    if (almacenInvIds.length) condInv.push({ almacen_id: almacenInvIds })
    await MovimientoInventario.destroy({ where: { [Op.or]: condInv } })
    await InventarioExistencia.destroy({ where: { [Op.or]: condInv } })
  }

  // Links proveedor-producto/servicio de fixtures (auto-ligados en cotización/directa) antes que catálogos
  // Productos/servicios son globales (sin empresa_id): se buscan solo por nombre
  const prodIds = (
    await Producto.findAll({ where: likeAny('nombre', prefixes), attributes: ['id'] })
  ).map((p) => p.id)
  if (prodIds.length) await ProveedorProducto.destroy({ where: { producto_id: prodIds } })
  const servIds = (
    await Servicio.findAll({ where: likeAny('nombre', prefixes), attributes: ['id'] })
  ).map((s) => s.id)
  if (servIds.length) await ProveedorServicio.destroy({ where: { servicio_id: servIds } })

  // Catálogos por empresa se borran antes que sus empresas (FK); productos/servicios globales aparte
  await Producto.destroy({ where: likeAny('nombre', prefixes) })
  await Servicio.destroy({ where: likeAny('nombre', prefixes) })
  const scoped = [
    [Almacen, 'nombre'],
    [CentroCosto, 'nombre']
  ]
  for (const [Model, field] of scoped) {
    const where = likeAny(field, prefixes)
    if (empresaIds.length) where[Op.or].push({ empresa_id: empresaIds })
    await Model.destroy({ where })
  }
  await Proveedor.destroy({ where: likeAny('razon_social', prefixes), force: true })
  await Temporada.destroy({ where: likeAny('temporada', prefixes), force: true })
  await Moneda.destroy({ where: likeAny('codigo', prefixes) })
  const unidadesPorBorrar = await UnidadMedida.findAll({
    where: likeAny('codigo', prefixes),
    attributes: ['id']
  })
  if (unidadesPorBorrar.length) {
    const unidadIds = unidadesPorBorrar.map((u) => u.id)
    const prodsDeUnidad = await Producto.findAll({
      where: { unidad_medida_id: unidadIds },
      attributes: ['id']
    })
    if (prodsDeUnidad.length) {
      const pIds = prodsDeUnidad.map((p) => p.id)
      await MovimientoInventario.destroy({ where: { producto_id: pIds } })
      await InventarioExistencia.destroy({ where: { producto_id: pIds } })
    }
    await Producto.destroy({ where: { unidad_medida_id: unidadIds } })
    await Servicio.destroy({ where: { unidad_medida_id: unidadIds } })
  }
  await UnidadMedida.destroy({ where: likeAny('codigo', prefixes) })
  if (usuarioIds.length) {
    await UsuarioEmpresa.destroy({ where: { usuario_id: usuarioIds } })
  }
  if (rolIds.length) {
    await RolPermiso.destroy({ where: { rol_id: rolIds } })
  }
  if (permisoIds.length) {
    await RolPermiso.destroy({ where: { permiso_id: permisoIds } })
    await PermisoAccion.destroy({ where: { permiso_id: permisoIds } })
  }
  if (moduloIds.length) await PermisoAccion.destroy({ where: { modulo_id: moduloIds } })
  if (accionIds.length) await PermisoAccion.destroy({ where: { accion_id: accionIds } })
  if (usuarioIds.length) await Usuario.destroy({ where: { id: usuarioIds } })
  if (rolIds.length) await Rol.destroy({ where: { id: rolIds } })
  if (permisoIds.length) await Permiso.destroy({ where: { id: permisoIds } })
  if (moduloIds.length) await Modulo.destroy({ where: { id: moduloIds } })
  if (accionIds.length) await Accion.destroy({ where: { id: accionIds } })
  if (empresaIds.length) await Empresa.destroy({ where: { id: empresaIds } })
}
