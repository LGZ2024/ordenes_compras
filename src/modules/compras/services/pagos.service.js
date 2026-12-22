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
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'
import { resolverMonedaYTipoCambio } from '../../catalogs/services/monedas.service.js'
import { MetodoPago } from '../../../models/metodos_pago.js'
import { assertMetodoPagoActivo } from '../../catalogs/services/metodosPago.service.js'

const usuarioAttrs = ['id', 'usuario', 'nombre_completo']
const pagoIncludeBase = [
  { model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] },
  { model: Proveedor, as: 'proveedor', attributes: ['id', 'razon_social', 'cuenta_bancaria'] },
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

const centavos = (n) => Math.round(Number(n) * 100)
const desdeCentavos = (n) => n / 100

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

// Saldos en centavos enteros (sin drift float); se calculan con locks ya tomados por el caller.
const aplicadoDePago = async (pagoId, transaction) => {
  const [rows] = await sequelize.query(
    'SELECT COALESCE(SUM(monto_aplicado), 0) AS aplicado FROM aplicaciones_pago WHERE pago_id = :pagoId',
    { replacements: { pagoId }, transaction }
  )
  return centavos(rows[0].aplicado)
}

const saldoFacturaCentavos = async (factura, transaction) => {
  const [rows] = await sequelize.query(
    `SELECT COALESCE(SUM(ap.monto_aplicado), 0) AS aplicado
     FROM aplicaciones_pago ap
     JOIN pagos p ON p.id = ap.pago_id
     WHERE ap.factura_id = :facturaId AND p.estado <> 'cancelado'`,
    { replacements: { facturaId: factura.id }, transaction }
  )
  return centavos(factura.total) - centavos(rows[0].aplicado)
}

const cargarPagoConLock = async (id, userId, transaction) => {
  const pago = await Pago.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
  if (!pago) throw new NotFoundError('Pago no encontrado', { id })
  await assertEmpresaAsignada(pago.empresa_id, userId)
  return pago
}

export async function getPago(id, userId, transaction) {
  const pago = await Pago.findByPk(id, { include: pagoInclude, transaction })
  if (!pago) throw new NotFoundError('Pago no encontrado', { id })
  await assertEmpresaAsignada(pago.empresa_id, userId)
  const historial = await loadHistorial(id, transaction)
  const aplicado = await aplicadoDePago(id, transaction)
  return {
    ...pago.toJSON(),
    historial,
    saldo_por_aplicar: desdeCentavos(centavos(pago.monto) - aplicado)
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
    include: pagoIncludeBase
  })
  return { rows, count, page, limit }
}

export async function createPago(data, userId) {
  await assertEmpresaAsignada(data.empresa_id, userId)
  const proveedor = await Proveedor.findByPk(data.proveedor_id)
  if (!proveedor) throw new NotFoundError('Proveedor no encontrado', { id: data.proveedor_id })
  await assertMetodoPagoActivo(data.metodo_pago_id)

  const { tipo_cambio_mxn: tipoCambio, decimales: decimalesMoneda } =
    await resolverMonedaYTipoCambio(data.moneda || 'MXN')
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
      const aplicado = await aplicadoDePago(pago.id, transaction)
      if (centavos(data.monto) < aplicado) {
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
    const montoC = centavos(data.monto_aplicado)
    const saldoFactura = await saldoFacturaCentavos(factura, transaction)
    const saldoPago = centavos(pago.monto) - (await aplicadoDePago(pago.id, transaction))
    if (montoC > saldoFactura || montoC > saldoPago) {
      throw new ConflictError('La aplicación excede el saldo de la factura o del pago')
    }
    await AplicacionPago.create(
      {
        pago_id: pago.id,
        factura_id: factura.id,
        monto_aplicado: desdeCentavos(montoC),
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
    const aplicado = await aplicadoDePago(pago.id, transaction)
    if (aplicado !== centavos(pago.monto)) {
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

export async function cancelarPago(id, motivo, userId) {
  return sequelize.transaction(async (transaction) => {
    const pago = await cargarPagoConLock(id, userId, transaction)
    if (!['borrador', 'procesado'].includes(pago.estado)) {
      throw new ConflictError('El pago ya está cancelado')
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
  if (!query.proveedor_id || !query.moneda) {
    throw new ValidationError('proveedor_id y moneda son requeridos')
  }
  const facturas = await FacturaProveedor.findAll({
    where: {
      empresa_id: scope.ids,
      proveedor_id: Number(query.proveedor_id),
      // Facturas legacy sin moneda capturada cuentan como MXN (igual que aplicarPago)
      ...(query.moneda === 'MXN'
        ? { [Op.or]: [{ moneda: 'MXN' }, { moneda: null }] }
        : { moneda: query.moneda }),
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
      const aplicado = (factura.aplicacionesPago || [])
        .filter((a) => a.pago && a.pago.estado !== 'cancelado')
        .reduce((acc, a) => acc + centavos(a.monto_aplicado), 0)
      const saldoC = centavos(factura.total) - aplicado
      const json = factura.toJSON()
      delete json.aplicacionesPago
      return { ...json, saldo: desdeCentavos(saldoC) }
    })
    .filter((f) => f.saldo > 0)
}
