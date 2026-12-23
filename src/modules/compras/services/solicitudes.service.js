import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { round4Exact } from '../../../shared/utils/decimalExacto.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { ConceptoSolicitud } from '../../../models/conceptos_solicituds.js'
import { SolicitudAprobacion } from '../../../models/solicitud_aprobaciones.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { CentroCosto } from '../../../models/centros_costos.js'
import { Usuario } from '../../../models/usuarios.js'
import { Empresa } from '../../../models/empresas.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'
import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { DistribucionCentroCosto } from '../../../models/distribuciones_centro_costo.js'
import { ConceptoSolicitudImpuesto } from '../../../models/conceptos_solicitud_impuestos.js'
import { Temporada } from '../../../models/temporadas.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { assertTemporadaActiva } from '../../catalogs/services/temporadas.service.js'
import { resolverMonedaYTipoCambio } from '../../catalogs/services/monedas.service.js'
import { asegurarPrecioReferenciaProveedor } from '../../catalogs/services/proveedores.service.js'
import { Proveedor } from '../../../models/proveedores.js'
import { assertPresupuestoConfigurado, registrarMovimientoPool } from './presupuestos.service.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { assertCantidadesPorUnidad } from '../../../shared/utils/cantidadPorUnidad.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { assertMetodoPagoActivo } from '../../catalogs/services/metodosPago.service.js'

const solicitudInclude = [
  { model: Usuario, as: 'solicitante', attributes: ['id', 'usuario', 'nombre_completo'] },
  { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
  { model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] },
  { model: Proveedor, as: 'proveedor', attributes: ['id', 'razon_social'] },
  { model: Temporada, as: 'temporada', attributes: ['id', 'temporada'] },
  { model: CondicionPago, as: 'condicionPago', attributes: ['id', 'nombre', 'dias_credito'] },
  { model: MetodoPago, as: 'metodoPago', attributes: ['id', 'nombre'] }
]

const detailInclude = [
  ...solicitudInclude,
  {
    model: ConceptoSolicitud,
    as: 'conceptos',
    include: [
      { model: UnidadMedida, as: 'unidadMedida', attributes: ['id', 'codigo', 'nombre'] },
      {
        model: DistribucionCentroCosto,
        as: 'distribuciones',
        include: [{ model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave', 'nombre'] }]
      },
      { model: ConceptoSolicitudImpuesto, as: 'impuestosDetalle' }
    ]
  },
  {
    model: SolicitudAprobacion,
    as: 'aprobaciones',
    include: [{ model: Usuario, as: 'aprobador', attributes: ['id', 'usuario', 'nombre_completo'] }]
  }
]

const loadHistorial = async (solicitudId, transaction) =>
  HistorialEstado.findAll({
    where: { entidad: 'solicitud', entidad_id: solicitudId },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })

const writeHistorial = (solicitudId, anterior, nuevo, userId, comentario, transaction) =>
  HistorialEstado.create(
    {
      entidad: 'solicitud',
      entidad_id: solicitudId,
      estado_anterior: anterior,
      estado_nuevo: nuevo,
      usuario_id: userId,
      comentario: comentario ?? null
    },
    { transaction }
  )

const assertCentroDeEmpresa = async (centroId, empresaId) => {
  const centro = await CentroCosto.findOne({ where: { id: centroId, empresa_id: empresaId } })
  if (!centro) {
    throw new ValidationError('El centro de costo no pertenece a esa empresa')
  }
  if (!centro.activo) {
    throw new ValidationError('El centro de costo está inactivo')
  }
}

const assertProveedorDirecta = async (proveedorId) => {
  if (proveedorId == null) {
    throw new ValidationError('proveedor_id es requerido en solicitud directa sin cotización')
  }
  const proveedor = await Proveedor.findByPk(proveedorId)
  if (!proveedor) throw new ValidationError('El proveedor no existe')
  if (!proveedor.activo) throw new ValidationError('El proveedor está inactivo')
}

const assertCondicionPagoActiva = async (condicionPagoId) => {
  if (condicionPagoId == null) {
    throw new ValidationError('condicion_pago_id es requerido en solicitud directa sin cotización')
  }
  const condicion = await CondicionPago.findByPk(condicionPagoId)
  if (!condicion) throw new ValidationError('La condición de pago no existe')
  if (!condicion.activo) throw new ValidationError('La condición de pago está inactiva')
}

const assertMonedaDirecta = async (moneda) => {
  if (moneda == null || String(moneda).trim() === '') {
    throw new ValidationError('moneda es requerido en solicitud directa sin cotización')
  }
  return resolverMonedaYTipoCambio(moneda)
}

const assertPreciosDirecta = (conceptos) => {
  if ((conceptos || []).some((c) => c.precio_estimado == null || Number(c.precio_estimado) <= 0)) {
    throw new ValidationError('Todos los conceptos requieren precio mayor a 0 en solicitud directa')
  }
}

const assertImpuestosSinDuplicados = (conceptos) => {
  for (const concepto of conceptos || []) {
    const vistos = new Set()
    for (const imp of concepto.impuestos || []) {
      const clave = `${imp.codigo_impuesto}|${imp.tipo_impuesto}|${imp.tipo_factor}`
      if (vistos.has(clave)) {
        throw new ValidationError(
          'Impuestos duplicados en el mismo concepto (codigo_impuesto, tipo_impuesto, tipo_factor)'
        )
      }
      vistos.add(clave)
    }
  }
}

const assertTipoCoincide = (tipo, conceptos) => {
  if (!tipo || !conceptos?.length) return
  const esperado = tipo === 'material' ? 'producto' : tipo === 'servicio' ? 'servicio' : null
  if (!esperado) return
  if (conceptos.some((concepto) => concepto.tipo_concepto !== esperado)) {
    throw new ValidationError(
      `El tipo de concepto debe ser ${esperado} cuando el tipo de solicitud es ${tipo}`
    )
  }
}

const resolverMonedasConceptos = async (conceptos, monedaFallback) => {
  const cache = new Map()
  const resueltos = []
  for (const concepto of conceptos || []) {
    const codigo = concepto.moneda_estimacion ?? monedaFallback ?? 'MXN'
    const clave = String(codigo).trim().toUpperCase()
    if (!cache.has(clave)) {
      cache.set(clave, await resolverMonedaYTipoCambio(clave))
    }
    const resuelta = cache.get(clave)
    resueltos.push({
      moneda: resuelta.moneda.codigo,
      tipo_cambio_mxn: resuelta.tipo_cambio_mxn,
      decimales: resuelta.decimales
    })
  }
  return resueltos
}

const esFolioUniqueError = (error) => {
  if (error?.name !== 'SequelizeUniqueConstraintError') return false
  const fields = error.fields ? Object.keys(error.fields) : null
  if (fields?.length) return fields.includes('folio')
  const texto = `${error.parent?.sqlMessage || ''} ${error.parent?.message || ''} ${error.message || ''}`
  if (texto.includes('uq_solicitudes_folio')) return true
  if (texto.includes('uq_')) return false
  return true
}

const sinDistribuciones = ({ distribuciones: _distribuciones, impuestos: _impuestos, ...resto }) =>
  resto

const round4Solicitud = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 10000) / 10000

const persistirImpuestosSolicitud = async (conceptosCreados, conceptosInput, transaction) => {
  const filas = []
  conceptosCreados.forEach((creado, idx) => {
    const base = round4Solicitud(Number(creado.cantidad) * Number(creado.precio_estimado || 0))
    for (const imp of conceptosInput[idx]?.impuestos || []) {
      let importe = 0
      if (imp.tipo_factor === 'tasa')
        importe = round4Solicitud((base * Number(imp.tasa_cuota)) / 100)
      else if (imp.tipo_factor === 'cuota')
        importe = round4Solicitud(Number(creado.cantidad) * Number(imp.tasa_cuota))
      filas.push({
        concepto_solicitud_id: creado.id,
        codigo_impuesto: imp.codigo_impuesto,
        tipo_impuesto: imp.tipo_impuesto,
        tipo_factor: imp.tipo_factor,
        tasa_cuota: imp.tipo_factor === 'exento' ? null : imp.tasa_cuota,
        base,
        importe
      })
    }
  })
  if (filas.length) {
    await ConceptoSolicitudImpuesto.bulkCreate(filas, { transaction })
  }
}

const assertRepartoValido = async (reparto, empresaId) => {
  const total = reparto.reduce((suma, fila) => suma + Number(fila.porcentaje), 0)
  if (Math.abs(total - 100) > 0.001) {
    throw new ValidationError('La distribución por centro de costo debe sumar 100%')
  }
  const ids = reparto.map((fila) => Number(fila.centro_costo_id))
  if (new Set(ids).size !== ids.length) {
    throw new ValidationError('La distribución tiene centros de costo duplicados')
  }
  for (const centroId of ids) {
    await assertCentroDeEmpresa(centroId, empresaId)
  }
}

// Catálogos globales: todo renglón referenciado debe ser producto/servicio ACTIVO (sin importar empresa)
const assertCatalogoPropio = async (conceptos, _empresaId, transaction) => {
  const productoIds = [
    ...new Set(
      conceptos
        .filter((concepto) => concepto.tipo_concepto === 'producto')
        .map((concepto) => concepto.producto_id)
        .filter(Boolean)
    )
  ]
  const servicioIds = [
    ...new Set(
      conceptos
        .filter((concepto) => concepto.tipo_concepto === 'servicio')
        .map((concepto) => concepto.servicio_id)
        .filter(Boolean)
    )
  ]
  if (productoIds.length) {
    const encontrados = await Producto.count({
      where: { id: productoIds, activo: true },
      transaction
    })
    if (encontrados !== productoIds.length) {
      throw new ValidationError('El producto no esta activo o no existe')
    }
  }
  if (servicioIds.length) {
    const encontrados = await Servicio.count({
      where: { id: servicioIds, activo: true },
      transaction
    })
    if (encontrados !== servicioIds.length) {
      throw new ValidationError('El servicio no esta activo o no existe')
    }
  }
  const unidadIds = [
    ...new Set(
      (conceptos || []).map((concepto) => concepto.unidad_medida_id).filter((id) => id != null)
    )
  ]
  if (unidadIds.length) {
    const encontradas = await UnidadMedida.count({
      where: { id: unidadIds, activo: true },
      transaction
    })
    if (encontradas !== unidadIds.length) {
      throw new ValidationError('La unidad de medida no está activa o no existe')
    }
  }
  await assertCantidadesPorUnidad(conceptos, { transaction })
}

const nextFolio = async (transaction) => {
  const year = new Date().getFullYear()
  // SQL crudo a propósito: incluye filas soft-deleted (unscoped no bastó) para no reusar folios
  const [rows] = await sequelize.query(
    'SELECT folio FROM solicitudes_compra WHERE folio LIKE :pat',
    { replacements: { pat: `SOL-${year}-%` }, transaction }
  )
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2])
    return Number.isInteger(n) && n > acc ? n : acc
  }, 0)
  return `SOL-${year}-${String(max + 1).padStart(4, '0')}`
}

export async function listSolicitudes(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado'],
    allowedSorts: ['id', 'fecha_solicitud', 'folio'],
    defaultSort: [['id', 'DESC']]
  })

  if (query.search) {
    const term = `%${String(query.search).replace(/[\\%_]/g, '\\$&')}%`
    where[Op.or] = [{ folio: { [Op.like]: term } }, { descripcion: { [Op.like]: term } }]
  }

  if (scope.vacio) return { rows: [], count: 0, page, limit }
  where.empresa_id = scope.ids

  const { rows, count } = await SolicitudCompra.findAndCountAll({
    where,
    order,
    limit,
    offset,
    distinct: true,
    include: [
      ...solicitudInclude,
      {
        model: ConceptoSolicitud,
        as: 'conceptos',
        attributes: ['id'],
        include: [
          {
            model: DistribucionCentroCosto,
            as: 'distribuciones',
            attributes: ['centro_costo_id'],
            include: [{ model: CentroCosto, as: 'centroCosto', attributes: ['id', 'clave'] }]
          }
        ]
      }
    ]
  })
  const rowsConCentros = rows.map((row) => {
    const json = row.toJSON()
    const vistos = new Map()
    for (const concepto of json.conceptos || []) {
      for (const dist of concepto.distribuciones || []) {
        if (dist.centroCosto && !vistos.has(dist.centroCosto.id)) {
          vistos.set(dist.centroCosto.id, dist.centroCosto.clave)
        }
      }
    }
    const claves = [...vistos.values()]
    const { conceptos: _conceptos, ...resto } = json
    return {
      ...resto,
      centros_resumen: claves.length ? claves.join(' · ') : json.centroCosto?.clave || ''
    }
  })
  return { rows: rowsConCentros, count, page, limit }
}

export async function getSolicitud(id, userId, transaction) {
  const solicitud = await SolicitudCompra.findByPk(id, { include: detailInclude, transaction })
  if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)
  const historial = await loadHistorial(id, transaction)
  return { ...solicitud.toJSON(), historial }
}

export async function createSolicitud(data, userId) {
  assertImpuestosSinDuplicados(data.conceptos)
  assertTipoCoincide(data.tipo, data.conceptos)
  await assertEmpresaAsignada(data.empresa_id, userId)
  await assertCentroDeEmpresa(data.centro_costo_id, data.empresa_id)
  await assertCatalogoPropio(data.conceptos, data.empresa_id)
  const reparto = data.distribuciones ?? [
    { centro_costo_id: data.centro_costo_id, porcentaje: 100 }
  ]
  if (data.distribuciones) {
    await assertRepartoValido(data.distribuciones, data.empresa_id)
  }
  for (const concepto of data.conceptos) {
    if (concepto.distribuciones?.length) {
      await assertRepartoValido(concepto.distribuciones, data.empresa_id)
    }
  }
  const requiereCotizacion = data.requiere_cotizacion !== false
  if (requiereCotizacion && (data.conceptos || []).some((c) => c.impuestos?.length)) {
    throw new ValidationError(
      'Los impuestos no aplican en solicitud con cotización; se capturan en la cotización'
    )
  }
  const proveedorId = requiereCotizacion ? null : (data.proveedor_id ?? null)
  const metodoPago = requiereCotizacion ? null : (data.metodo_pago_id ?? null)
  if (metodoPago != null) await assertMetodoPagoActivo(metodoPago)
  const condicionPagoId = requiereCotizacion ? null : (data.condicion_pago_id ?? null)
  await assertTemporadaActiva(data.temporada_id)
  let monedaDirecta = null
  let tipoCambioDirecta = null
  let decimalesDirecta = null
  if (!requiereCotizacion) {
    // Flujo directo: solo proveedor + precio estándar. Método/condición/moneda se capturan en la orden.
    await assertProveedorDirecta(proveedorId)
    assertPreciosDirecta(data.conceptos)
    if (condicionPagoId != null) await assertCondicionPagoActiva(condicionPagoId)
    if (data.moneda) {
      const resuelta = await assertMonedaDirecta(data.moneda)
      monedaDirecta = resuelta.moneda.codigo
      tipoCambioDirecta = resuelta.tipo_cambio_mxn
      decimalesDirecta = resuelta.decimales
    }
  }

  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      return await sequelize.transaction(async (transaction) => {
        // Revalidaciones dentro de la tx: un cambio concurrente de catálogos
        // (centro/producto/temporada/proveedor/moneda inactivos) no debe persistir.
        assertImpuestosSinDuplicados(data.conceptos)
        assertTipoCoincide(data.tipo, data.conceptos)
        await assertEmpresaAsignada(data.empresa_id, userId)
        await assertCentroDeEmpresa(data.centro_costo_id, data.empresa_id)
        await assertCatalogoPropio(data.conceptos, data.empresa_id, transaction)
        if (data.distribuciones) {
          await assertRepartoValido(data.distribuciones, data.empresa_id)
        }
        for (const concepto of data.conceptos) {
          if (concepto.distribuciones?.length) {
            await assertRepartoValido(concepto.distribuciones, data.empresa_id)
          }
        }
        await assertTemporadaActiva(data.temporada_id)
        if (metodoPago != null) await assertMetodoPagoActivo(metodoPago)
        if (!requiereCotizacion) {
          await assertProveedorDirecta(proveedorId)
          assertPreciosDirecta(data.conceptos)
          if (condicionPagoId != null) await assertCondicionPagoActiva(condicionPagoId)
          if (data.moneda) {
            // Capturar la revalidación in-tx: la cabecera creada usa estos valores
            // (si hubo retry de folio, no se persiste el snapshot pre-tx stale)
            const resueltaTx = await assertMonedaDirecta(data.moneda)
            monedaDirecta = resueltaTx.moneda.codigo
            tipoCambioDirecta = resueltaTx.tipo_cambio_mxn
            decimalesDirecta = resueltaTx.decimales
          }
        }
        const monedasResueltas = await resolverMonedasConceptos(
          data.conceptos,
          requiereCotizacion ? null : monedaDirecta
        )
        const folio = await nextFolio(transaction)
        const solicitud = await SolicitudCompra.create(
          {
            folio,
            fecha_solicitud: data.fecha_solicitud,
            fecha_requerida: data.fecha_requerida ?? null,
            solicitante_id: userId,
            empresa_id: data.empresa_id,
            centro_costo_id: data.centro_costo_id,
            requiere_cotizacion: requiereCotizacion,
            proveedor_id: proveedorId,
            metodo_pago_id: metodoPago,
            condicion_pago_id: condicionPagoId,
            moneda: monedaDirecta,
            decimales_moneda: decimalesDirecta,
            tipo_cambio_mxn: tipoCambioDirecta,
            temporada_id: data.temporada_id,
            tipo: data.tipo,
            descripcion: data.descripcion,
            estado: 'pendiente_revision'
          },
          { transaction }
        )
        const conceptosCreados = await ConceptoSolicitud.bulkCreate(
          data.conceptos.map((concepto, idx) => ({
            ...sinDistribuciones(concepto),
            moneda_estimacion: monedasResueltas[idx].moneda,
            tipo_cambio_mxn_estimado: monedasResueltas[idx].tipo_cambio_mxn,
            solicitud_id: solicitud.id
          })),
          { transaction }
        )
        await DistribucionCentroCosto.bulkCreate(
          conceptosCreados.flatMap((concepto, idx) =>
            (data.conceptos[idx].distribuciones ?? reparto).map((fila) => ({
              concepto_solicitud_id: concepto.id,
              centro_costo_id: fila.centro_costo_id,
              porcentaje: fila.porcentaje,
              created_by: userId
            }))
          ),
          { transaction }
        )
        if (!requiereCotizacion) {
          await persistirImpuestosSolicitud(conceptosCreados, data.conceptos, transaction)
          for (let idx = 0; idx < conceptosCreados.length; idx += 1) {
            await asegurarPrecioReferenciaProveedor(
              {
                proveedorId,
                tipoConcepto: conceptosCreados[idx].tipo_concepto,
                referenciaId:
                  conceptosCreados[idx].producto_id || conceptosCreados[idx].servicio_id,
                precioUnitario: data.conceptos[idx].precio_estimado,
                moneda: monedasResueltas[idx].moneda
              },
              transaction
            )
          }
        }
        await writeHistorial(
          solicitud.id,
          null,
          'pendiente_revision',
          userId,
          'Solicitud creada',
          transaction
        )
        return getSolicitud(solicitud.id, userId, transaction)
      })
    } catch (error) {
      if (esFolioUniqueError(error) && attempt < 11) continue
      if (error?.name === 'SequelizeUniqueConstraintError') {
        throw new ValidationError(
          'Datos duplicados: revisa los impuestos y la distribución por centro de costo de cada concepto'
        )
      }
      throw toConflict(error, 'No se pudo generar el folio, intente de nuevo')
    }
  }
  throw new ConflictError('No se pudo generar el folio, intente de nuevo')
}

export async function updateSolicitud(id, data, userId) {
  const solicitud = await SolicitudCompra.findByPk(id)
  if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)

  const empresaId = data.empresa_id !== undefined ? data.empresa_id : solicitud.empresa_id
  const centroId =
    data.centro_costo_id !== undefined ? data.centro_costo_id : solicitud.centro_costo_id
  if (data.empresa_id !== undefined || data.centro_costo_id !== undefined) {
    await assertEmpresaAsignada(empresaId, userId)
    await assertCentroDeEmpresa(centroId, empresaId)
  }
  if (data.distribuciones) {
    await assertRepartoValido(data.distribuciones, empresaId)
  }
  for (const concepto of data.conceptos || []) {
    if (concepto.distribuciones?.length) {
      await assertRepartoValido(concepto.distribuciones, empresaId)
    }
  }
  assertImpuestosSinDuplicados(data.conceptos)
  assertTipoCoincide(data.tipo !== undefined ? data.tipo : solicitud.tipo, data.conceptos)
  const requiereCotizacion =
    (data.requiere_cotizacion !== undefined
      ? data.requiere_cotizacion
      : solicitud.requiere_cotizacion) !== false
  if (requiereCotizacion && (data.conceptos || []).some((c) => c.impuestos?.length)) {
    throw new ValidationError(
      'Los impuestos no aplican en solicitud con cotización; se capturan en la cotización'
    )
  }
  const proveedorId = requiereCotizacion
    ? null
    : data.proveedor_id !== undefined
      ? data.proveedor_id
      : (solicitud.proveedor_id ?? null)
  if (!requiereCotizacion) {
    await assertProveedorDirecta(proveedorId)
    if (data.conceptos) {
      assertPreciosDirecta(data.conceptos)
    } else {
      // Cambio a directa sin enviar conceptos: validar los precios ya guardados (> 0)
      const guardados = await ConceptoSolicitud.findAll({
        where: { solicitud_id: id },
        attributes: ['precio_estimado']
      })
      assertPreciosDirecta(guardados)
    }
  }
  if (
    data.temporada_id != null &&
    Number(data.temporada_id) !== Number(solicitud.temporada_id ?? 0)
  ) {
    await assertTemporadaActiva(data.temporada_id)
  }
  const metodoPago = requiereCotizacion
    ? null
    : data.metodo_pago_id !== undefined
      ? data.metodo_pago_id
      : (solicitud.metodo_pago_id ?? null)
  if (metodoPago != null) await assertMetodoPagoActivo(metodoPago)
  const condicionPagoId = requiereCotizacion
    ? null
    : data.condicion_pago_id !== undefined
      ? data.condicion_pago_id
      : (solicitud.condicion_pago_id ?? null)
  if (!requiereCotizacion) {
    // Método/condición/moneda ya no se exigen en la solicitud (se capturan en la orden);
    // si vienen informados se validan como antes.
    if (
      condicionPagoId != null &&
      Number(condicionPagoId) !== Number(solicitud.condicion_pago_id ?? 0)
    ) {
      await assertCondicionPagoActiva(condicionPagoId)
    }
    const monedaEfectiva = data.moneda !== undefined ? data.moneda : (solicitud.moneda ?? null)
    if (monedaEfectiva) {
      await assertMonedaDirecta(monedaEfectiva)
    }
  }

  return sequelize.transaction(async (transaction) => {
    // Re-valida estado con lock: una aprobación concurrente gana y esto hace409 (I14)
    const actual = await SolicitudCompra.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!actual) throw new NotFoundError('Solicitud no encontrada', { id })
    // Re-check de empresa tras el lock: si cambió entre la lectura previa y aquí →403
    await assertEmpresaAsignada(actual.empresa_id, userId)
    if (actual.estado !== 'pendiente_revision') {
      throw new ConflictError('Solo se puede editar una solicitud pendiente de revisión')
    }
    if (
      data.empresa_id !== undefined &&
      Number(data.empresa_id) !== Number(actual.empresa_id) &&
      !data.conceptos &&
      !data.distribuciones
    ) {
      throw new ConflictError(
        'Para cambiar la empresa debes reenviar los conceptos y el reparto completos'
      )
    }
    const centroAnterior = actual.centro_costo_id
    const eraConCotizacion = actual.requiere_cotizacion !== false
    // Snapshots desde la fila BLOQUEADA (no la lectura pre-lock): undefined = conservar, null = limpiar.
    const requiereLocked =
      (data.requiere_cotizacion !== undefined
        ? data.requiere_cotizacion
        : actual.requiere_cotizacion) !== false
    const proveedorLocked = requiereLocked
      ? null
      : data.proveedor_id !== undefined
        ? data.proveedor_id
        : (actual.proveedor_id ?? null)
    const metodoLocked = requiereLocked
      ? null
      : data.metodo_pago_id !== undefined
        ? data.metodo_pago_id
        : (actual.metodo_pago_id ?? null)
    const condicionLocked = requiereLocked
      ? null
      : data.condicion_pago_id !== undefined
        ? data.condicion_pago_id
        : (actual.condicion_pago_id ?? null)
    const temporadaLocked =
      data.temporada_id !== undefined ? data.temporada_id : (actual.temporada_id ?? null)
    let monedaLocked = null
    let tipoCambioLocked = null
    let decimalesLocked = null
    if (!requiereLocked) {
      await assertProveedorDirecta(proveedorLocked)
      if (metodoLocked != null) await assertMetodoPagoActivo(metodoLocked)
      if (
        condicionLocked != null &&
        Number(condicionLocked) !== Number(actual.condicion_pago_id ?? 0)
      ) {
        await assertCondicionPagoActiva(condicionLocked)
      }
      const monedaEfectivaLocked = data.moneda !== undefined ? data.moneda : (actual.moneda ?? null)
      if (monedaEfectivaLocked) {
        const resuelta = await assertMonedaDirecta(monedaEfectivaLocked)
        monedaLocked = resuelta.moneda.codigo
        tipoCambioLocked = resuelta.tipo_cambio_mxn
        decimalesLocked = resuelta.decimales
      }
    }
    if (
      data.temporada_id != null &&
      Number(data.temporada_id) !== Number(actual.temporada_id ?? 0)
    ) {
      await assertTemporadaActiva(data.temporada_id)
    }
    assertImpuestosSinDuplicados(data.conceptos)
    if (requiereLocked && (data.conceptos || []).some((c) => c.impuestos?.length)) {
      throw new ValidationError(
        'Los impuestos no aplican en solicitud con cotización; se capturan en la cotización'
      )
    }
    assertTipoCoincide(data.tipo !== undefined ? data.tipo : actual.tipo, data.conceptos)
    const fields = { ...data }
    delete fields.conceptos
    delete fields.distribuciones
    for (const clave of Object.keys(fields)) {
      if (fields[clave] === undefined) delete fields[clave]
    }
    const monedaPreviaLocked = actual.moneda
    Object.assign(actual, fields)
    actual.requiere_cotizacion = requiereLocked
    actual.proveedor_id = proveedorLocked
    actual.metodo_pago_id = metodoLocked
    actual.condicion_pago_id = condicionLocked
    actual.moneda = monedaLocked
    actual.decimales_moneda = decimalesLocked
    actual.tipo_cambio_mxn = tipoCambioLocked
    actual.temporada_id = temporadaLocked
    if (
      actual.fecha_requerida &&
      actual.fecha_solicitud &&
      actual.fecha_requerida < actual.fecha_solicitud
    ) {
      throw new ValidationError(
        'La fecha requerida no puede ser anterior a la fecha de la solicitud'
      )
    }
    actual.updated_at = new Date()
    await actual.save({ transaction })
    const revalidarGuardados =
      !requiereLocked &&
      (eraConCotizacion || data.requiere_cotizacion !== undefined || data.moneda !== undefined)
    if (
      !data.conceptos &&
      (revalidarGuardados || data.tipo !== undefined || (requiereLocked && !eraConCotizacion))
    ) {
      // Sin conceptos nuevos: revalida los guardados (update→directa) y el tipo efectivo.
      const guardados = await ConceptoSolicitud.findAll({
        where: { solicitud_id: actual.id },
        transaction
      })
      assertTipoCoincide(actual.tipo, guardados)
      if (requiereLocked && !eraConCotizacion && guardados.length) {
        // Al pasar a con-cotización sin conceptos nuevos, los impuestos
        // traslado previos ya no aplican: se borran para no sumarlos a la reserva
        await ConceptoSolicitudImpuesto.destroy({
          where: { concepto_solicitud_id: guardados.map((g) => g.id) },
          transaction
        })
      }
      if (revalidarGuardados) {
        assertPreciosDirecta(guardados)
        await assertCatalogoPropio(guardados, actual.empresa_id, transaction)
        const monedaHeaderOverride =
          data.moneda !== undefined && data.moneda !== monedaPreviaLocked ? data.moneda : null
        for (const guardado of guardados) {
          const codigo = monedaHeaderOverride ?? guardado.moneda_estimacion ?? 'MXN'
          const resuelta = await resolverMonedaYTipoCambio(codigo)
          await ConceptoSolicitud.update(
            {
              moneda_estimacion: resuelta.moneda.codigo,
              tipo_cambio_mxn_estimado: resuelta.tipo_cambio_mxn
            },
            { where: { id: guardado.id }, transaction }
          )
        }
      }
    }

    const reparto = data.distribuciones ?? [
      { centro_costo_id: actual.centro_costo_id, porcentaje: 100 }
    ]

    // Reparto revalidado bajo lock contra la empresa vigente (no solo pre-lock)
    const filasRepartoEntrante = data.conceptos
      ? data.conceptos.flatMap((c) => c.distribuciones ?? reparto)
      : (data.distribuciones ?? [])
    const centroIdsReparto = [
      ...new Set(filasRepartoEntrante.map((d) => Number(d.centro_costo_id)))
    ]
    if (centroIdsReparto.length) {
      const centrosOk = await CentroCosto.findAll({
        where: { id: centroIdsReparto, empresa_id: actual.empresa_id, activo: true },
        attributes: ['id'],
        transaction
      })
      if (centrosOk.length !== centroIdsReparto.length) {
        throw new ValidationError(
          'Un centro de costo del reparto no pertenece a la empresa o está inactivo'
        )
      }
    }

    if (data.conceptos) {
      // Contra la empresa vigente post-assign y bajo lock (review: stale-empresa edge)
      await assertCatalogoPropio(data.conceptos, actual.empresa_id, transaction)
      assertTipoCoincide(actual.tipo, data.conceptos)
      const monedasResueltas = await resolverMonedasConceptos(
        data.conceptos,
        requiereLocked ? null : monedaLocked
      )
      const conceptosPrevios = await ConceptoSolicitud.findAll({
        where: { solicitud_id: actual.id },
        attributes: ['id'],
        transaction
      })
      if (conceptosPrevios.length) {
        await ConceptoSolicitudImpuesto.destroy({
          where: { concepto_solicitud_id: conceptosPrevios.map((c) => c.id) },
          force: true,
          transaction
        })
      }
      await ConceptoSolicitud.destroy({
        where: { solicitud_id: actual.id },
        force: true,
        transaction
      })
      const conceptosCreados = await ConceptoSolicitud.bulkCreate(
        data.conceptos.map((concepto, idx) => ({
          ...sinDistribuciones(concepto),
          moneda_estimacion: monedasResueltas[idx].moneda,
          tipo_cambio_mxn_estimado: monedasResueltas[idx].tipo_cambio_mxn,
          solicitud_id: actual.id
        })),
        { transaction }
      )
      await DistribucionCentroCosto.bulkCreate(
        conceptosCreados.flatMap((concepto, idx) =>
          (data.conceptos[idx].distribuciones ?? reparto).map((fila) => ({
            concepto_solicitud_id: concepto.id,
            centro_costo_id: fila.centro_costo_id,
            porcentaje: fila.porcentaje,
            created_by: userId
          }))
        ),
        { transaction }
      )
      if (!requiereLocked) {
        await persistirImpuestosSolicitud(conceptosCreados, data.conceptos, transaction)
        for (let idx = 0; idx < conceptosCreados.length; idx += 1) {
          await asegurarPrecioReferenciaProveedor(
            {
              proveedorId: proveedorLocked,
              tipoConcepto: conceptosCreados[idx].tipo_concepto,
              referenciaId: conceptosCreados[idx].producto_id || conceptosCreados[idx].servicio_id,
              precioUnitario: data.conceptos[idx].precio_estimado,
              moneda: monedasResueltas[idx].moneda
            },
            transaction
          )
        }
      }
    } else if (data.distribuciones) {
      // Reemplaza el reparto de todos los conceptos vigentes con el enviado
      const conceptosVigentes = await ConceptoSolicitud.findAll({
        where: { solicitud_id: actual.id },
        transaction
      })
      const conceptoIds = conceptosVigentes.map((concepto) => concepto.id)
      if (conceptoIds.length) {
        await DistribucionCentroCosto.destroy({
          where: { concepto_solicitud_id: conceptoIds },
          force: true,
          transaction
        })
      }
      await DistribucionCentroCosto.bulkCreate(
        conceptosVigentes.flatMap((concepto) =>
          reparto.map((fila) => ({
            concepto_solicitud_id: concepto.id,
            centro_costo_id: fila.centro_costo_id,
            porcentaje: fila.porcentaje,
            created_by: userId
          }))
        ),
        { transaction }
      )
    } else if (actual.centro_costo_id !== centroAnterior) {
      // Remapear solo el default exacto (1 fila, 100%, centro viejo); repartos custom intactos
      await sequelize.query(
        `UPDATE distribuciones_centro_costo d
         JOIN conceptos_solicitud cs ON cs.id = d.concepto_solicitud_id
         SET d.centro_costo_id = :nuevo
         WHERE cs.solicitud_id = :solicitud
           AND d.centro_costo_id = :viejo
           AND d.porcentaje = 100
           AND (
             SELECT COUNT(*) FROM distribuciones_centro_costo x
             WHERE x.concepto_solicitud_id = d.concepto_solicitud_id
           ) = 1`,
        {
          replacements: {
            nuevo: actual.centro_costo_id,
            viejo: centroAnterior,
            solicitud: actual.id
          },
          transaction
        }
      )
    }
    return getSolicitud(actual.id, userId, transaction)
  })
}

export async function deleteSolicitud(id, userId) {
  const solicitud = await SolicitudCompra.findByPk(id)
  if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)

  return sequelize.transaction(async (transaction) => {
    // Re-valida estado con lock: una aprobación concurrente gana y esto hace409 (I14)
    const actual = await SolicitudCompra.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!actual) throw new NotFoundError('Solicitud no encontrada', { id })
    // Re-check de empresa tras el lock: si cambió entre la lectura previa y aquí →403
    await assertEmpresaAsignada(actual.empresa_id, userId)
    if (actual.estado !== 'pendiente_revision') {
      throw new ConflictError('Solo se puede eliminar una solicitud pendiente de revisión')
    }
    await actual.destroy({ transaction })
    return actual
  })
}

const decidir = async (id, userId, nuevoEstado, motivo, transaction) => {
  const solicitud = await SolicitudCompra.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  })
  if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)
  if (solicitud.estado !== 'pendiente_revision') {
    throw new ConflictError('La solicitud ya fue decidida')
  }

  const anterior = solicitud.estado
  solicitud.estado = nuevoEstado
  solicitud.autorizado_por = userId
  solicitud.fecha_autorizacion = new Date()
  if (motivo) solicitud.motivo_rechazo = motivo
  solicitud.updated_at = new Date()
  await solicitud.save({ transaction })

  const [aprobacion, creada] = await SolicitudAprobacion.findOrCreate({
    where: { solicitud_id: solicitud.id, nivel: 1 },
    defaults: {
      aprobador_id: userId,
      estado: nuevoEstado === 'aprobada' ? 'aprobada' : 'rechazada',
      fecha_decision: new Date()
    },
    transaction
  })
  if (!creada) {
    aprobacion.aprobador_id = userId
    aprobacion.estado = nuevoEstado === 'aprobada' ? 'aprobada' : 'rechazada'
    aprobacion.fecha_decision = new Date()
    await aprobacion.save({ transaction })
  }

  await writeHistorial(solicitud.id, anterior, nuevoEstado, userId, motivo, transaction)
  if (nuevoEstado === 'aprobada') {
    await reservarPresupuestoSolicitud(solicitud, userId, transaction)
  }
  return getSolicitud(solicitud.id, userId, transaction)
}

async function reservarPresupuestoSolicitud(solicitud, userId, transaction) {
  const conceptos = await ConceptoSolicitud.findAll({
    where: { solicitud_id: solicitud.id },
    transaction
  })
  if (!conceptos.length) {
    throw new ValidationError('La solicitud debe contener al menos un concepto')
  }
  const conceptosConPrecio = conceptos.filter((concepto) => concepto.precio_estimado != null)
  if (solicitud.requiere_cotizacion === false && conceptosConPrecio.length !== conceptos.length) {
    throw new ValidationError(
      'Todos los conceptos requieren precio estimado para validar presupuesto'
    )
  }

  // Batch:1 query de distribuciones +1 de presupuestos destino (antes N+1)
  const distribuciones = await DistribucionCentroCosto.findAll({
    where: { concepto_solicitud_id: conceptos.map((concepto) => concepto.id) },
    transaction
  })
  const distsPorConcepto = new Map()
  for (const distribucion of distribuciones) {
    const key = distribucion.concepto_solicitud_id
    if (!distsPorConcepto.has(key)) distsPorConcepto.set(key, [])
    distsPorConcepto.get(key).push(distribucion)
  }

  // Reserva con impuestos traslado persistidos (directa): base + Σ traslado
  // (exento importa 0; retenciones no suman, paridad con buildConceptosOrden).
  // Sin impuestos persistidos (con cotización) se reserva solo la base.
  const impuestosTraslado = solicitud.requiere_cotizacion
    ? []
    : await ConceptoSolicitudImpuesto.findAll({
        where: {
          concepto_solicitud_id: conceptosConPrecio.map((concepto) => concepto.id),
          tipo_impuesto: 'traslado'
        },
        attributes: ['concepto_solicitud_id', 'importe'],
        transaction
      })
  const trasladoPorConcepto = new Map()
  // Con cotización los impuestos viven en la cotización: el traslado persistido
  // en la solicitud (residual legacy) no suma a la reserva
  for (const imp of impuestosTraslado) {
    trasladoPorConcepto.set(
      imp.concepto_solicitud_id,
      (trasladoPorConcepto.get(imp.concepto_solicitud_id) || 0) + Number(imp.importe)
    )
  }

  const fecha = solicitud.fecha_requerida || solicitud.fecha_solicitud
  const anio = Number(String(fecha).slice(0, 4))
  const mes = Number(String(fecha).slice(5, 7))
  const totalesPorCentro = new Map()
  for (const concepto of conceptosConPrecio) {
    const dists = distsPorConcepto.get(concepto.id) || []
    const suma = dists.reduce((acc, d) => acc + Number(d.porcentaje), 0)
    if (Math.abs(suma - 100) > 0.001) {
      throw new ValidationError('El reparto de centros de costo debe sumar 100%')
    }
    const baseConcepto =
      Number(concepto.cantidad) * Number(concepto.precio_estimado) +
      (trasladoPorConcepto.get(concepto.id) || 0)
    const tipoCambioConcepto = Number(concepto.tipo_cambio_mxn_estimado) || 1
    for (const distribucion of dists) {
      const monto = baseConcepto * tipoCambioConcepto * (Number(distribucion.porcentaje) / 100)
      totalesPorCentro.set(
        distribucion.centro_costo_id,
        (totalesPorCentro.get(distribucion.centro_costo_id) || 0) + monto
      )
    }
  }

  // Todo centro distribuido exige presupuesto configurado, incluso si el
  // concepto no aporta monto a reservar (precio nulo en con-cotización)
  const centrosDistribuidos = new Set()
  for (const dists of distsPorConcepto.values()) {
    for (const d of dists) centrosDistribuidos.add(d.centro_costo_id)
  }
  for (const centroCostoId of centrosDistribuidos) {
    await assertPresupuestoConfigurado(
      { empresaId: solicitud.empresa_id, centroCostoId, anio, mes },
      transaction
    )
  }

  for (const [centroCostoId, monto] of totalesPorCentro) {
    const redondeado = round4Exact(monto, 2)
    if (redondeado > 0) {
      await assertPresupuestoConfigurado(
        { empresaId: solicitud.empresa_id, centroCostoId, anio, mes },
        transaction
      )
      await registrarMovimientoPool(
        {
          empresaId: solicitud.empresa_id,
          centroCostoId,
          anio,
          mes,
          tipo: 'reservado',
          monto: redondeado,
          entidad: 'solicitud',
          entidad_id: solicitud.id,
          usuario_id: userId,
          comentario: 'Reserva automatica por aprobacion de solicitud'
        },
        transaction
      )
    }
  }
}

export async function setDistribuciones(id, data, userId) {
  const solicitud = await SolicitudCompra.findByPk(id)
  if (!solicitud) throw new NotFoundError('Solicitud no encontrada', { id })
  await assertEmpresaAsignada(solicitud.empresa_id, userId)

  return sequelize.transaction(async (transaction) => {
    // Lock + validaciones DENTRO de la transaccion: un PUT concurrente con
    // la aprobacion espera el lock y luego ve 'aprobada' -> 409 (paridad TOCTOU)
    const actual = await SolicitudCompra.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!actual) throw new NotFoundError('Solicitud no encontrada', { id })
    await assertEmpresaAsignada(actual.empresa_id, userId, transaction)
    if (actual.estado !== 'pendiente_revision') {
      throw new ConflictError(
        'La distribucion solo puede cambiarse mientras la solicitud esta pendiente'
      )
    }

    const conceptos = await ConceptoSolicitud.findAll({
      where: { solicitud_id: actual.id },
      attributes: ['id'],
      transaction
    })
    const conceptoIds = new Set(conceptos.map((concepto) => concepto.id))
    const enviados = new Set(data.distribuciones.map((d) => Number(d.concepto_solicitud_id)))
    for (const conceptoId of enviados) {
      if (!conceptoIds.has(conceptoId)) {
        throw new ValidationError('El renglon no pertenece a la solicitud')
      }
    }
    if (enviados.size !== conceptoIds.size) {
      throw new ValidationError('Debe enviar el reparto de todos los renglones de la solicitud')
    }

    const vistos = new Set()
    for (const distribucion of data.distribuciones) {
      const clave = `${Number(distribucion.concepto_solicitud_id)}:${Number(distribucion.centro_costo_id)}`
      if (vistos.has(clave)) {
        throw new ValidationError('Centro duplicado en el reparto del renglón')
      }
      vistos.add(clave)
      const centro = await CentroCosto.findOne({
        where: {
          id: distribucion.centro_costo_id,
          empresa_id: actual.empresa_id,
          activo: true
        },
        transaction
      })
      if (!centro) {
        throw new ValidationError('El centro de costo no pertenece a la empresa de la solicitud')
      }
    }

    const porConcepto = new Map()
    for (const distribucion of data.distribuciones) {
      const key = Number(distribucion.concepto_solicitud_id)
      porConcepto.set(key, (porConcepto.get(key) || 0) + Number(distribucion.porcentaje))
    }
    for (const suma of porConcepto.values()) {
      if (Math.abs(suma - 100) > 0.001) {
        throw new ValidationError('El reparto de centros de costo debe sumar 100%')
      }
    }

    for (const conceptoId of porConcepto.keys()) {
      await DistribucionCentroCosto.destroy({
        where: { concepto_solicitud_id: conceptoId },
        force: true,
        transaction
      })
    }
    await DistribucionCentroCosto.bulkCreate(
      data.distribuciones.map((distribucion) => ({
        concepto_solicitud_id: distribucion.concepto_solicitud_id,
        centro_costo_id: distribucion.centro_costo_id,
        porcentaje: distribucion.porcentaje,
        created_by: userId
      })),
      { transaction }
    )
    return getSolicitud(actual.id, userId, transaction)
  })
}

export async function aprobarSolicitud(id, userId) {
  return sequelize.transaction((transaction) => decidir(id, userId, 'aprobada', null, transaction))
}

export async function rechazarSolicitud(id, userId, motivo) {
  return sequelize.transaction((transaction) =>
    decidir(id, userId, 'rechazada', motivo, transaction)
  )
}
