import { Producto } from '../../models/productos.js'
import { Servicio } from '../../models/servicios.js'
import { UnidadMedida } from '../../models/unidades_medidas.js'
import { ValidationError } from './CustomError.js'

const unidadInclude = {
  model: UnidadMedida,
  as: 'unidadMedida',
  attributes: ['permite_decimales', 'nombre']
}

// Si la unidad del producto/servicio no permite decimales, la cantidad debe ser entera.
export const assertCantidadPorUnidad = (producto, cantidad) => {
  if (cantidad == null) return
  const unidad = producto?.unidadMedida
  if (!unidad || unidad.permite_decimales !== false) return
  if (!Number.isInteger(Number(cantidad))) {
    throw new ValidationError(
      `"${producto.nombre || 'El producto'}" se maneja en cantidades enteras (unidad: ${unidad.nombre || ''}): captura un número entero`
    )
  }
}

// Valida los renglones [{producto_id|servicio_id, cantidad}] contra la unidad de cada referencia.
// Si el renglón trae unidad_medida_id propia (configurada en la solicitud), esa manda sobre la del producto.
export const assertCantidadesPorUnidad = async (
  rows,
  { transaction, campoCantidad = 'cantidad' } = {}
) => {
  if (!rows?.length) return
  const productoIds = [...new Set(rows.map((r) => r.producto_id).filter(Boolean))]
  const servicioIds = [...new Set(rows.map((r) => r.servicio_id).filter(Boolean))]
  const unidadIds = [...new Set(rows.map((r) => r.unidad_medida_id).filter(Boolean))]
  const [productos, servicios, unidades] = await Promise.all([
    productoIds.length
      ? Producto.findAll({ where: { id: productoIds }, include: [unidadInclude], transaction })
      : [],
    servicioIds.length
      ? Servicio.findAll({ where: { id: servicioIds }, include: [unidadInclude], transaction })
      : [],
    unidadIds.length
      ? UnidadMedida.findAll({
          where: { id: unidadIds },
          attributes: ['id', 'permite_decimales', 'nombre'],
          transaction
        })
      : []
  ])
  const porId = new Map()
  for (const p of productos) porId.set(`p:${p.id}`, p)
  for (const s of servicios) porId.set(`s:${s.id}`, s)
  const unidadPorId = new Map(unidades.map((u) => [u.id, u]))
  for (const row of rows) {
    const ref = row.producto_id
      ? porId.get(`p:${row.producto_id}`)
      : porId.get(`s:${row.servicio_id}`)
    if (!ref) continue
    const unidadOverride = row.unidad_medida_id ? unidadPorId.get(row.unidad_medida_id) : null
    assertCantidadPorUnidad(
      unidadOverride ? { nombre: ref.nombre, unidadMedida: unidadOverride } : ref,
      row[campoCantidad]
    )
  }
}
