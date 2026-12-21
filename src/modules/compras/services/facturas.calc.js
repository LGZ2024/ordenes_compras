const toNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

export const round4 = (value) => Math.round((toNumber(value) + Number.EPSILON) * 10000) / 10000

export const round2 = (value) => Math.round((toNumber(value) + Number.EPSILON) * 100) / 100

const importeImpuesto = ({ base, cantidad, tasa, exento, tipoFactor }) => {
  if (exento || tipoFactor === 'exento') return 0
  if (tipoFactor === 'cuota') return round4(cantidad * tasa)
  return round4((base * tasa) / 100)
}

export function calcularLinea(concepto, { impuestosOC = [] } = {}) {
  const cantidad = toNumber(concepto.cantidad)
  const precioUnitario = toNumber(concepto.precio_unitario)
  const base = round4(cantidad * precioUnitario)
  const detalle = Array.isArray(concepto.impuestosDetalle) ? concepto.impuestosDetalle : []

  let impuestosDetalle
  if (detalle.length > 0) {
    impuestosDetalle = detalle.map((impuesto) => {
      const exento = impuesto.exento === true
      const tasa = toNumber(impuesto.tasa_o_cuota)
      const impuestoOrden = impuesto.concepto_orden_impuesto_id
        ? impuestosOC.find((i) => i.id === impuesto.concepto_orden_impuesto_id)
        : null
      const tipoFactor =
        impuesto.tipo_factor ?? impuestoOrden?.tipo_factor ?? (exento ? 'exento' : 'tasa')
      return {
        concepto_orden_impuesto_id: impuesto.concepto_orden_impuesto_id ?? null,
        tipo_impuesto: impuesto.tipo_impuesto,
        naturaleza: impuesto.naturaleza ?? 'traslado',
        tasa_o_cuota: tasa,
        exento,
        importe: importeImpuesto({ base, cantidad, tasa, exento, tipoFactor })
      }
    })
  } else {
    impuestosDetalle = impuestosOC.map((impuesto) => {
      const exento = impuesto.tipo_factor === 'exento'
      const tasa = exento ? 0 : toNumber(impuesto.tasa_cuota)
      return {
        concepto_orden_impuesto_id: impuesto.id,
        tipo_impuesto: impuesto.codigo_impuesto,
        naturaleza: impuesto.tipo_impuesto,
        tasa_o_cuota: tasa,
        exento,
        importe: importeImpuesto({
          base,
          cantidad,
          tasa,
          exento,
          tipoFactor: impuesto.tipo_factor
        })
      }
    })
  }

  const traslado = round4(
    impuestosDetalle
      .filter((impuesto) => impuesto.naturaleza === 'traslado')
      .reduce((total, impuesto) => total + impuesto.importe, 0)
  )
  const retencion = round4(
    impuestosDetalle
      .filter((impuesto) => impuesto.naturaleza === 'retencion')
      .reduce((total, impuesto) => total + impuesto.importe, 0)
  )
  const importe = round4(base + traslado - retencion)

  return {
    concepto_orden_id: concepto.concepto_orden_id ?? null,
    cantidad,
    precio_unitario: precioUnitario,
    base,
    impuestos: traslado,
    traslado,
    retencion,
    importe,
    totalLinea: importe,
    impuestosDetalle
  }
}

export function calcularTotales(lineas) {
  const calculadas = lineas.map((linea) =>
    linea.impuestosDetalle ? linea : calcularLinea(linea, { impuestosOC: linea.impuestosOC ?? [] })
  )
  const subtotal = round4(calculadas.reduce((total, linea) => total + toNumber(linea.base), 0))
  const impuestos = round4(
    calculadas.reduce((total, linea) => total + toNumber(linea.traslado ?? linea.impuestos), 0)
  )
  const retenciones = round4(
    calculadas.reduce((total, linea) => total + toNumber(linea.retencion), 0)
  )
  return {
    subtotal,
    impuestos,
    retenciones,
    total: round4(subtotal + impuestos - retenciones),
    lineas: calculadas
  }
}
