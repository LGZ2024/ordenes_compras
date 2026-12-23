import { readFile } from 'node:fs/promises'
import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Pago } from '../../../models/pagos.js'
import { AplicacionPago } from '../../../models/aplicaciones_pago.js'
import { PagoDocumento } from '../../../models/pago_documentos.js'
import { FacturaProveedor } from '../../../models/facturas_proveedor.js'
import { OrdenCompra } from '../../../models/ordenes_compra.js'
import { Empresa } from '../../../models/empresas.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Usuario } from '../../../models/usuarios.js'
import { HistorialEstado } from '../../../models/historial_estados.js'
import { CondicionPago } from '../../../models/condiciones_pago.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertEmpresaAsignada, empresaScope } from '../../../shared/utils/empresaAccess.js'
import {
  ConflictError,
  InternalServerError,
  NotFoundError,
  ValidationError
} from '../../../shared/utils/CustomError.js'
import { rutaAbsolutaDe } from '../../../shared/utils/documentosArchivo.js'
import { generarPagoPdf } from '../../../emails/pagoPdf.js'
import { enviarCorreo } from '../../../emails/index.js'
import logger from '../../../shared/utils/logger.js'
import { resolverMonedaYTipoCambio } from '../../catalogs/services/monedas.service.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { assertMetodoPagoActivo } from '../../catalogs/services/metodosPago.service.js'

const usuarioAttrs = ['id', 'usuario', 'nombre_completo']
const pagoIncludeBase = [
  { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
  {
    model: Proveedor,
    as: 'proveedor',
    attributes: ['id', 'razon_social', 'cuenta_bancaria', 'correo', 'rfc']
  },
  { model: Usuario, as: 'procesadoPor', attributes: usuarioAttrs },
  { model: Usuario, as: 'canceladoPor', attributes: usuarioAttrs },
  { model: Usuario, as: 'creadoPor', attributes: usuarioAttrs },
  { model: MetodoPago, as: 'metodoPago', attributes: ['id', 'nombre'] }
]
const pagoInclude = [
  ...pagoIncludeBase,
  {
    model: AplicacionPago,
    as: 'aplicaciones',
    include: [
      {
        model: FacturaProveedor,
        as: 'factura',
        attributes: [
          'id',
          'serie',
          'folio',
          'total',
          'moneda',
          'decimales_moneda',
          'estado',
          'fecha_emision',
          'fecha_vencimiento'
        ],
        include: [
          {
            model: OrdenCompra,
            as: 'ordenCompra',
            attributes: [
              'id',
              'folio',
              'metodo_pago_id',
              'moneda',
              'tipo_cambio_mxn',
              'condicion_pago_id'
            ],
            include: [
              {
                model: CondicionPago,
                as: 'condicionPago',
                attributes: ['id', 'nombre', 'dias_credito']
              }
            ]
          },
          {
            model: RegimenFiscal,
            as: 'regimenFiscalEmisor',
            attributes: ['id', 'codigo', 'nombre']
          }
        ]
      },
      { model: Usuario, as: 'creador', attributes: usuarioAttrs }
    ]
  },
  {
    model: PagoDocumento,
    as: 'documentos',
    attributes: [
      'id',
      'tipo',
      'nombre_original',
      'mime',
      'tamano_bytes',
      'created_at',
      'created_by'
    ],
    include: [{ model: Usuario, as: 'creadoPor', attributes: usuarioAttrs }]
  }
]

// Montos escalados por decimales_moneda (2 en MXN/USD/GBP/CHF, 4 en BHD/KWD, etc.)
// en vez de centavos fijos: DECIMAL(14,4) no debe perder precisión sub-centavo.
const decMoneda = (valor, fallback = 2) => {
  if (valor === null || valor === undefined || valor === '') return fallback
  const dec = Number(valor)
  return Number.isInteger(dec) && dec >= 0 && dec <= 4 ? dec : fallback
}
const escalaMoneda = (dec) => 10 ** decMoneda(dec)
const round4 = (n) => Math.round(Number(n || 0) * 10000) / 10000
const aEscalado = (n, dec) => Math.round(Number(n || 0) * escalaMoneda(dec))
const desdeEscalado = (n, dec) => n / escalaMoneda(dec)
const eqMonto = (a, b, dec = 2) => aEscalado(a, dec) === aEscalado(b, dec)

// Fechas DATEONLY llegan como Date UTC medianoche: slice ISO conserva el día
// Rechaza montos no representables exactos a la escala de la moneda
// (p. ej. 0.004 en una moneda de 2 decimales): escalarlos los convertiría en 0
// o en otro valor, y un pago así se procesaría "aplicado" sin aplicar nada.
const assertMontoRepresentable = (monto, dec, campo = 'monto') => {
  const escalado = aEscalado(monto, dec)
  if (escalado <= 0 || desdeEscalado(escalado, dec) !== Number(monto)) {
    throw new ValidationError(
      `El ${campo} no es válido para la moneda indicada: debe ser mayor a 0 con máximo ${dec} decimales`
    )
  }
}

const formatearFecha = (valor) => {
  if (!valor) return ''
  const f = valor instanceof Date ? valor : new Date(valor)
  return Number.isNaN(f.getTime()) ? String(valor).slice(0, 10) : f.toISOString().slice(0, 10)
}

const writeHistorial = (pagoId, anterior, nuevo, userId, comentario, transaction) =>
  HistorialEstado.create(
    {
      entidad: 'pago',
      entidad_id: pagoId,
      estado_anterior: anterior,
      estado_nuevo: nuevo,
      usuario_id: userId,
      comentario: comentario ?? null
    },
    { transaction }
  )

const loadHistorial = async (pagoId, transaction) =>
  HistorialEstado.findAll({
    where: { entidad: 'pago', entidad_id: pagoId },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC']
    ],
    transaction
  })

const nextFolio = async (empresaId, transaction) => {
  const year = new Date().getFullYear()
  const [rows] = await sequelize.query(
    'SELECT folio FROM pagos WHERE empresa_id = :empresaId AND folio LIKE :pat',
    { replacements: { empresaId, pat: `PAG-${year}-%` }, transaction }
  )
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2])
    return Number.isInteger(n) && n > acc ? n : acc
  }, 0)
  return `PAG-${year}-${String(max + 1).padStart(4, '0')}`
}

// Saldos en unidades escaladas enteras (sin drift float); se calculan con locks ya tomados por el caller.
const aplicadoDePago = async (pagoId, transaction, dec) => {
  const [rows] = await sequelize.query(
    'SELECT COALESCE(SUM(monto_aplicado), 0) AS aplicado FROM aplicaciones_pago WHERE pago_id = :pagoId',
    { replacements: { pagoId }, transaction }
  )
  return aEscalado(round4(rows[0].aplicado), dec)
}

const saldoFacturaEscalado = async (factura, transaction, dec) => {
  const [rows] = await sequelize.query(
    `SELECT COALESCE(SUM(ap.monto_aplicado), 0) AS aplicado
     FROM aplicaciones_pago ap
     JOIN pagos p ON p.id = ap.pago_id
     WHERE ap.factura_id = :facturaId AND p.estado <> 'cancelado'`,
    { replacements: { facturaId: factura.id }, transaction }
  )
  return aEscalado(factura.total, dec) - aEscalado(round4(rows[0].aplicado), dec)
}

const cargarPagoConLock = async (id, userId, transaction) => {
  const pago = await Pago.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
  if (!pago) throw new NotFoundError('Pago no encontrado', { id })
  await assertEmpresaAsignada(pago.empresa_id, userId, transaction)
  return pago
}

export async function getPago(id, userId, transaction) {
  const pago = await Pago.findByPk(id, { include: pagoInclude, transaction })
  if (!pago) throw new NotFoundError('Pago no encontrado', { id })
  await assertEmpresaAsignada(pago.empresa_id, userId)
  const historial = await loadHistorial(id, transaction)
  const dec = decMoneda(pago.decimales_moneda)
  const aplicado = await aplicadoDePago(id, transaction, dec)
  return {
    ...pago.toJSON(),
    historial,
    saldo_por_aplicar:
      pago.estado === 'cancelado' ? 0 : desdeEscalado(aEscalado(pago.monto, dec) - aplicado, dec)
  }
}

export async function listPagos(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['estado', 'proveedor_id'],
    allowedSorts: ['id', 'fecha_pago', 'monto', 'folio'],
    defaultSort: [['id', 'DESC']]
  })
  if (scope.vacio) return { rows: [], count: 0, page, limit }
  where.empresa_id = scope.ids
  if (query.search) where.folio = { [Op.like]: `%${query.search}%` }

  const { rows, count } = await Pago.findAndCountAll({
    where,
    order,
    limit,
    offset,
    distinct: true,
    include: [
      ...pagoIncludeBase,
      {
        model: AplicacionPago,
        as: 'aplicaciones',
        attributes: ['id', 'monto_aplicado'],
        include: [{ model: FacturaProveedor, as: 'factura', attributes: ['id', 'serie', 'folio'] }]
      }
    ]
  })
  return { rows, count, page, limit }
}

export async function createPago(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)
  const proveedor = await Proveedor.findByPk(data.proveedor_id)
  if (!proveedor) throw new NotFoundError('Proveedor no encontrado', { id: data.proveedor_id })
  if (!proveedor.activo) throw new ValidationError('El proveedor está inactivo')
  await assertMetodoPagoActivo(data.metodo_pago_id)

  const { tipo_cambio_mxn: tipoCambio, decimales: decimalesMoneda } =
    await resolverMonedaYTipoCambio(data.moneda || 'MXN')
  assertMontoRepresentable(data.monto, decimalesMoneda)
  const moneda = String(data.moneda || 'MXN')
    .trim()
    .toUpperCase()

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await sequelize.transaction(async (transaction) => {
        const folio = await nextFolio(data.empresa_id, transaction)
        const pago = await Pago.create(
          {
            empresa_id: data.empresa_id,
            proveedor_id: proveedor.id,
            folio,
            fecha_pago: data.fecha_pago,
            monto: data.monto,
            moneda,
            decimales_moneda: decimalesMoneda,
            tipo_cambio_mxn: tipoCambio,
            metodo_pago_id: data.metodo_pago_id,
            referencia_bancaria: data.referencia_bancaria ?? null,
            estado: 'borrador',
            created_by: userId
          },
          { transaction }
        )
        await writeHistorial(pago.id, null, 'borrador', userId, 'Pago creado', transaction)
        return getPago(pago.id, userId, transaction)
      })
    } catch (error) {
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt < 4) continue
      throw toConflict(error, 'No se pudo generar el folio, intente de nuevo')
    }
  }
  throw new ConflictError('No se pudo generar el folio, intente de nuevo')
}

export async function updatePago(id, data, userId) {
  return sequelize.transaction(async (transaction) => {
    const pago = await cargarPagoConLock(id, userId, transaction)
    if (pago.estado !== 'borrador') {
      throw new ConflictError('Solo se puede editar un pago en borrador')
    }
    if (data.monto !== undefined) {
      const dec = decMoneda(pago.decimales_moneda)
      assertMontoRepresentable(data.monto, dec)
      const aplicado = await aplicadoDePago(pago.id, transaction, dec)
      if (aEscalado(data.monto, dec) < aplicado) {
        throw new ConflictError('El monto no puede ser menor al total aplicado')
      }
    }
    if (data.metodo_pago_id !== undefined) {
      await assertMetodoPagoActivo(data.metodo_pago_id, transaction)
    }
    for (const campo of ['fecha_pago', 'monto', 'metodo_pago_id', 'referencia_bancaria']) {
      if (data[campo] !== undefined) pago[campo] = data[campo]
    }
    pago.updated_at = new Date()
    await pago.save({ transaction })
    await writeHistorial(pago.id, pago.estado, pago.estado, userId, 'Pago actualizado', transaction)
    return getPago(pago.id, userId, transaction)
  })
}

export async function aplicarPago(id, data, userId) {
  return sequelize.transaction(async (transaction) => {
    const pago = await cargarPagoConLock(id, userId, transaction)
    if (pago.estado !== 'borrador') {
      throw new ConflictError('Solo se pueden aplicar pagos en borrador')
    }
    const factura = await FacturaProveedor.findByPk(data.factura_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!factura) throw new NotFoundError('Factura no encontrada', { id: data.factura_id })
    if (
      factura.estado !== 'aprobada' ||
      Number(factura.empresa_id) !== Number(pago.empresa_id) ||
      Number(factura.proveedor_id) !== Number(pago.proveedor_id) ||
      (factura.moneda || 'MXN') !== pago.moneda
    ) {
      throw new ValidationError(
        'El pago y la factura deben coincidir en empresa, proveedor y moneda; la factura debe estar aprobada'
      )
    }
    const existente = await AplicacionPago.findOne({
      where: { pago_id: pago.id, factura_id: factura.id },
      transaction
    })
    if (existente) {
      throw new ConflictError('La factura ya está aplicada en este pago')
    }
    const decPago = decMoneda(pago.decimales_moneda, decMoneda(factura.decimales_moneda))
    const decFactura =
      factura.decimales_moneda != null ? decMoneda(factura.decimales_moneda) : decPago
    assertMontoRepresentable(data.monto_aplicado, decPago, 'monto a aplicar')
    if (decFactura !== decPago) {
      assertMontoRepresentable(data.monto_aplicado, decFactura, 'monto a aplicar')
    }
    const montoEscFactura = aEscalado(data.monto_aplicado, decFactura)
    const saldoFactura = await saldoFacturaEscalado(factura, transaction, decFactura)
    const saldoPago =
      aEscalado(pago.monto, decPago) - (await aplicadoDePago(pago.id, transaction, decPago))
    if (montoEscFactura > saldoFactura || aEscalado(data.monto_aplicado, decPago) > saldoPago) {
      throw new ConflictError('La aplicación excede el saldo de la factura o del pago')
    }
    await AplicacionPago.create(
      {
        pago_id: pago.id,
        factura_id: factura.id,
        monto_aplicado: desdeEscalado(aEscalado(data.monto_aplicado, decPago), decPago),
        created_by: userId
      },
      { transaction }
    )
    return getPago(pago.id, userId, transaction)
  })
}

export async function quitarAplicacion(pagoId, aplicacionId, userId) {
  return sequelize.transaction(async (transaction) => {
    const pago = await cargarPagoConLock(pagoId, userId, transaction)
    if (pago.estado !== 'borrador') {
      throw new ConflictError('Solo se pueden quitar aplicaciones de un pago en borrador')
    }
    const aplicacion = await AplicacionPago.findOne({
      where: { id: aplicacionId, pago_id: pago.id },
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    if (!aplicacion) throw new NotFoundError('Aplicación no encontrada', { id: aplicacionId })
    // Orden de locks pago→factura (igual que aplicarPago) antes de modificar saldos
    await FacturaProveedor.findByPk(aplicacion.factura_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    })
    await aplicacion.destroy({ transaction })
    return getPago(pago.id, userId, transaction)
  })
}

export async function procesarPago(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const pago = await cargarPagoConLock(id, userId, transaction)
    if (pago.estado !== 'borrador') {
      throw new ConflictError('Solo se puede procesar un pago en borrador')
    }
    const dec = decMoneda(pago.decimales_moneda)
    assertMontoRepresentable(pago.monto, dec)
    const aplicado = await aplicadoDePago(pago.id, transaction, dec)
    if (!eqMonto(desdeEscalado(aplicado, dec), pago.monto, dec)) {
      throw new ConflictError('El pago debe estar aplicado completamente para procesarse')
    }
    const anterior = pago.estado
    pago.estado = 'procesado'
    pago.procesado_por = userId
    pago.fecha_procesado = new Date()
    pago.updated_at = new Date()
    await pago.save({ transaction })
    await writeHistorial(pago.id, anterior, 'procesado', userId, 'Pago procesado', transaction)
    return getPago(pago.id, userId, transaction)
  })
}

export async function enviarComprobantePago(id, userId) {
  // Recheck bajo lock: un cancelar concurrente no debe recibir comprobante
  await sequelize.transaction(async (transaction) => {
    const bloqueado = await Pago.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
      attributes: ['id', 'estado', 'empresa_id']
    })
    if (!bloqueado) throw new NotFoundError('Pago no encontrado', { id })
    await assertEmpresaAsignada(bloqueado.empresa_id, userId, transaction)
    if (bloqueado.estado !== 'procesado') {
      throw new ConflictError('Solo se puede enviar el comprobante de un pago procesado')
    }
  })
  const pago = await getPago(id, userId)
  if (pago.estado !== 'procesado') {
    throw new ConflictError('Solo se puede enviar el comprobante de un pago procesado')
  }
  if (!pago.proveedor?.correo) {
    throw new ValidationError('El proveedor no tiene correo registrado')
  }
  const aplicaciones = []
  for (const a of pago.aplicaciones || []) {
    const factura = a.factura
    let saldoRestante = null
    if (factura) {
      const rows = await AplicacionPago.findAll({
        where: { factura_id: factura.id },
        include: [{ model: Pago, as: 'pago', attributes: ['estado'] }]
      })
      const aplicado = rows
        .filter((r) => r.pago?.estado !== 'cancelado')
        .reduce((acc, r) => acc + Number(r.monto_aplicado || 0), 0)
      saldoRestante = Math.round((Number(factura.total || 0) - aplicado) * 10000) / 10000
    }
    aplicaciones.push({
      factura: factura ? `${factura.serie}-${factura.folio}` : '—',
      total: factura?.total ?? null,
      montoAplicado: a.monto_aplicado,
      saldoRestante
    })
  }
  const data = {
    folio: pago.folio,
    fechaPago: formatearFecha(pago.fecha_pago),
    proveedor: pago.proveedor?.razon_social || '',
    proveedorRfc: pago.proveedor?.rfc || '',
    empresa: pago.empresa?.nombre || '',
    monto: pago.monto,
    moneda: pago.moneda,
    decimalesMoneda: pago.decimales_moneda,
    tipoCambioMxn: pago.tipo_cambio_mxn,
    metodoPago: pago.metodoPago?.nombre || '',
    referenciaBancaria: pago.referencia_bancaria || '',
    aplicaciones
  }
  const pdf = await generarPagoPdf(data)
  const adjuntos = [{ filename: `Pago-${pago.folio}.pdf`, content: pdf }]
  const docsPdf = await PagoDocumento.findAll({
    where: { pago_id: pago.id, tipo: 'pdf' },
    order: [['created_at', 'ASC']]
  })
  let bytesAdjuntos = pdf.length
  for (const doc of docsPdf.slice(0, 10)) {
    try {
      const tamano = Number(doc.tamano_bytes || 0)
      if (tamano && bytesAdjuntos + tamano > 25 * 1024 * 1024) {
        logger.warn('Comprobante PDF omitido del envío por límite de tamaño', {
          pagoId: pago.id,
          documentoId: doc.id
        })
        continue
      }
      const content = await readFile(rutaAbsolutaDe(doc.ruta_relativa))
      if (bytesAdjuntos + content.length > 25 * 1024 * 1024) {
        logger.warn('Comprobante PDF omitido del envío por límite de tamaño', {
          pagoId: pago.id,
          documentoId: doc.id
        })
        continue
      }
      bytesAdjuntos += content.length
      adjuntos.push({ filename: doc.nombre_original, content })
    } catch (error) {
      logger.warn('No se pudo adjuntar comprobante PDF del pago', {
        pagoId: pago.id,
        documentoId: doc.id,
        error: error.message
      })
    }
  }
  let resultado
  try {
    resultado = await enviarCorreo({
      type: 'pago',
      email: pago.proveedor.correo,
      folio: pago.folio,
      nombre: pago.proveedor.razon_social,
      data,
      attachments: adjuntos
    })
  } catch (error) {
    throw new InternalServerError(`No se pudo enviar el comprobante al proveedor: ${error.message}`)
  }
  let historialRegistrado = true
  await sequelize.transaction(async (transaction) => {
    const actual = await Pago.findByPk(pago.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
      attributes: ['id', 'estado']
    })
    if (actual?.estado !== 'procesado') {
      historialRegistrado = false
      logger.warn('El pago dejó de estar procesado durante el envío; no se registra el envío', {
        pagoId: pago.id
      })
      return
    }
    await writeHistorial(
      pago.id,
      pago.estado,
      pago.estado,
      userId,
      'Comprobante de pago enviado al proveedor',
      transaction
    )
  })
  return {
    success: true,
    messageId: resultado.messageId,
    ...(historialRegistrado
      ? {}
      : {
          advertencia:
            'El pago cambió de estado durante el envío: el correo salió pero no quedó registrado en el historial'
        })
  }
}

export async function cancelarPago(id, motivo, userId) {
  return sequelize.transaction(async (transaction) => {
    const pago = await cargarPagoConLock(id, userId, transaction)
    if (!['borrador', 'procesado'].includes(pago.estado)) {
      throw new ConflictError('El pago ya está cancelado')
    }
    // Orden de locks pago→factura (igual que aplicarPago) antes de liberar saldos
    const aplicaciones = await AplicacionPago.findAll({
      where: { pago_id: pago.id },
      attributes: ['factura_id'],
      transaction
    })
    const facturaIds = [...new Set(aplicaciones.map((a) => String(a.factura_id)))].sort()
    for (const facturaId of facturaIds) {
      await FacturaProveedor.findByPk(facturaId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      })
    }
    const anterior = pago.estado
    pago.estado = 'cancelado'
    pago.cancelado_por = userId
    pago.fecha_cancelado = new Date()
    pago.motivo_cancelacion = motivo
    pago.updated_at = new Date()
    await pago.save({ transaction })
    await writeHistorial(pago.id, anterior, 'cancelado', userId, motivo, transaction)
    return getPago(pago.id, userId, transaction)
  })
}

export async function listFacturasDisponibles(query, userId) {
  const scope = await empresaScope(userId, query.empresa_id)
  if (scope.vacio) return []
  const limit = Math.min(Math.max(1, Number.parseInt(query.limit, 10) || 100), 500)
  const porFacturaId = Boolean(query.factura_id)
  if (!porFacturaId && (!query.proveedor_id || !query.moneda)) {
    throw new ValidationError('proveedor_id y moneda son requeridos')
  }
  const condiciones = []
  if (!porFacturaId) {
    condiciones.push({ proveedor_id: Number(query.proveedor_id) })
    // Facturas legacy sin moneda capturada cuentan como MXN (igual que aplicarPago)
    condiciones.push(
      query.moneda === 'MXN'
        ? { [Op.or]: [{ moneda: 'MXN' }, { moneda: null }] }
        : { moneda: query.moneda }
    )
    if (query.search) {
      condiciones.push({
        [Op.or]: [
          { serie: { [Op.like]: `%${query.search}%` } },
          { folio: { [Op.like]: `%${query.search}%` } }
        ]
      })
    }
  }
  if (!porFacturaId) {
    // Agregación SQL: saldo y límite resueltos en BD (sin cargar en memoria
    // todas las aplicaciones de todas las facturas del proveedor)
    const searchLike = query.search ? `%${String(query.search).trim()}%` : null
    const [candidatas] = await sequelize.query(
      `SELECT fp.id AS id,
              CAST(fp.total AS DECIMAL(20,4)) - COALESCE(SUM(CASE WHEN p.id IS NOT NULL THEN ap.monto_aplicado ELSE 0 END), 0) AS saldo
       FROM facturas_proveedor fp
       LEFT JOIN aplicaciones_pago ap ON ap.factura_id = fp.id
       LEFT JOIN pagos p ON p.id = ap.pago_id AND p.estado <> 'cancelado'
       WHERE fp.empresa_id IN (:scopeIds)
         AND fp.estado = 'aprobada'
         AND fp.proveedor_id = :proveedorId
         AND ${query.moneda === 'MXN' ? "(fp.moneda = 'MXN' OR fp.moneda IS NULL)" : 'fp.moneda = :moneda'}
         ${searchLike ? 'AND (fp.serie LIKE :search OR fp.folio LIKE :search)' : ''}
       GROUP BY fp.id, fp.fecha_vencimiento, fp.total
       HAVING saldo > 0
       ORDER BY fp.fecha_vencimiento ASC, fp.id ASC
       LIMIT :limit`,
      {
        replacements: {
          scopeIds: scope.ids,
          proveedorId: Number(query.proveedor_id),
          moneda: query.moneda,
          search: searchLike,
          limit
        }
      }
    )
    if (!candidatas.length) return []
    const saldoPorId = new Map(candidatas.map((r) => [String(r.id), Number(r.saldo)]))
    const hidratadas = await FacturaProveedor.findAll({
      where: { id: candidatas.map((r) => r.id) },
      include: [
        {
          model: OrdenCompra,
          as: 'ordenCompra',
          attributes: [
            'id',
            'folio',
            'metodo_pago_id',
            'moneda',
            'tipo_cambio_mxn',
            'condicion_pago_id'
          ],
          include: [
            {
              model: CondicionPago,
              as: 'condicionPago',
              attributes: ['id', 'nombre', 'dias_credito']
            },
            { model: MetodoPago, as: 'metodoPago', attributes: ['id', 'nombre'] }
          ]
        },
        {
          model: RegimenFiscal,
          as: 'regimenFiscalEmisor',
          attributes: ['id', 'codigo', 'nombre']
        }
      ]
    })
    const porId = new Map(hidratadas.map((f) => [String(f.id), f]))
    return candidatas
      .map((r) => porId.get(String(r.id)))
      .filter(Boolean)
      .map((f) => ({ ...f.toJSON(), saldo: saldoPorId.get(String(f.id)) }))
  }
  const facturas = await FacturaProveedor.findAll({
    where: {
      empresa_id: scope.ids,
      ...(porFacturaId ? { id: query.factura_id } : {}),
      ...(condiciones.length ? { [Op.and]: condiciones } : {}),
      estado: 'aprobada'
    },
    order: [['fecha_vencimiento', 'ASC']],
    include: [
      {
        model: OrdenCompra,
        as: 'ordenCompra',
        attributes: [
          'id',
          'folio',
          'metodo_pago_id',
          'moneda',
          'tipo_cambio_mxn',
          'condicion_pago_id'
        ],
        include: [
          {
            model: CondicionPago,
            as: 'condicionPago',
            attributes: ['id', 'nombre', 'dias_credito']
          },
          { model: MetodoPago, as: 'metodoPago', attributes: ['id', 'nombre'] }
        ]
      },
      {
        model: RegimenFiscal,
        as: 'regimenFiscalEmisor',
        attributes: ['id', 'codigo', 'nombre']
      },
      {
        model: AplicacionPago,
        as: 'aplicacionesPago',
        attributes: ['id', 'pago_id', 'monto_aplicado'],
        include: [{ model: Pago, as: 'pago', attributes: ['id', 'estado', 'folio'] }]
      }
    ]
  })
  return facturas
    .map((factura) => {
      const dec = decMoneda(factura.decimales_moneda)
      const aplicadoRaw = (factura.aplicacionesPago || [])
        .filter((a) => a.pago && a.pago.estado !== 'cancelado')
        .reduce((acc, a) => acc + Number(a.monto_aplicado || 0), 0)
      const saldoEsc = aEscalado(factura.total, dec) - aEscalado(round4(aplicadoRaw), dec)
      const json = factura.toJSON()
      delete json.aplicacionesPago
      return { json: { ...json, saldo: desdeEscalado(saldoEsc, dec) }, saldoEsc }
    })
    .filter((f) => f.saldoEsc > 0)
    .slice(0, limit)
    .map((f) => f.json)
}
