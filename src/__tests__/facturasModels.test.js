import { describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../config/modelAssociations.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'
import { ConceptoFactura } from '../models/conceptos_factura.js'
import { ConceptoFacturaImpuesto } from '../models/conceptos_factura_impuestos.js'
import { HistorialEstado } from '../models/historial_estados.js'

setupAssociations()

describe('facturas canonical models', () => {
  it('uses UUID ids and exposes reconciled columns', () => {
    expect(FacturaProveedor.rawAttributes.id.type.key).toBe('UUID')
    for (const column of [
      'empresa_id',
      'proveedor_id',
      'orden_compra_id',
      'moneda',
      'tipo_cambio_mxn',
      'motivo_rechazo',
      'motivo_cancelacion',
      'revisado_por',
      'fecha_revision',
      'estado'
    ]) {
      expect(FacturaProveedor.rawAttributes[column]).toBeDefined()
    }
    expect(FacturaProveedor.rawAttributes.moneda.type.key).toBe('STRING')
    expect(FacturaProveedor.rawAttributes.moneda.type.toSql()).toBe('VARCHAR(3)')
    expect(FacturaProveedor.rawAttributes.tipo_cambio_mxn.type.key).toBe('DECIMAL')

    expect(ConceptoFactura.rawAttributes.id.type.key).toBe('UUID')
    expect(ConceptoFactura.rawAttributes.factura_id.type.key).toBe('UUID')
    expect(ConceptoFactura.rawAttributes.concepto_orden_id.type.key).toBe('INTEGER')
    expect(ConceptoFactura.rawAttributes.concepto_orden_impuesto_id.type.key).toBe('INTEGER')

    expect(ConceptoFacturaImpuesto.rawAttributes.id.type.key).toBe('UUID')
    expect(ConceptoFacturaImpuesto.rawAttributes.concepto_factura_id.type.key).toBe('UUID')
    expect(ConceptoFacturaImpuesto.rawAttributes.concepto_orden_impuesto_id.type.key).toBe(
      'INTEGER'
    )
    expect(ConceptoFacturaImpuesto.rawAttributes.naturaleza).toBeDefined()
    expect(ConceptoFacturaImpuesto.rawAttributes.naturaleza.defaultValue).toBe('traslado')
  })

  it('registers factura associations in the central setup', () => {
    expect(FacturaProveedor.associations.empresa).toBeDefined()
    expect(FacturaProveedor.associations.proveedor).toBeDefined()
    expect(FacturaProveedor.associations.ordenCompra).toBeDefined()
    expect(FacturaProveedor.associations.condicionPago).toBeDefined()
    expect(FacturaProveedor.associations.revisador).toBeDefined()
    expect(FacturaProveedor.associations.conceptos).toBeDefined()
    expect(ConceptoFactura.associations.factura).toBeDefined()
    expect(ConceptoFactura.associations.conceptoOrden).toBeDefined()
    expect(ConceptoFactura.associations.impuestosDetalle).toBeDefined()
    expect(ConceptoFacturaImpuesto.associations.concepto).toBeDefined()
    expect(ConceptoFacturaImpuesto.associations.conceptoOrdenImpuesto).toBeDefined()
  })

  it('computes line total from base + impuestos - retencion', () => {
    const concepto = ConceptoFactura.build({
      cantidad: 2,
      precio_unitario: 100,
      base: 200,
      impuestos: 32,
      traslado: 32,
      retencion: 10
    })
    expect(concepto.getTotalLinea()).toBe(222)
  })

  it('adds uuid key to estado history', () => {
    expect(HistorialEstado.rawAttributes.entidad_uuid).toBeDefined()
    expect(HistorialEstado.rawAttributes.entidad_id.allowNull).toBe(true)
  })
})
