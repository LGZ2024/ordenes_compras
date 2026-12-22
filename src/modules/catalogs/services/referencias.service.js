import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { UnidadMedida } from '../../../models/unidades_medidas.js'

const unidadInclude = {
  model: UnidadMedida,
  as: 'unidadMedida',
  attributes: ['id', 'permite_decimales']
}

// Catálogos globales: cualquier empresa puede usar cualquier producto/servicio.
// empresaId se conserva en la firma por compatibilidad con los callers (ya no filtra).
export async function productosOpciones(_userId, _empresaId) {
  return Producto.findAll({
    where: { activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'sku', 'nombre', 'descripcion', 'unidad_medida_id', 'controla_inventario'],
    include: [unidadInclude]
  })
}

export async function serviciosOpciones(_userId, _empresaId) {
  return Servicio.findAll({
    where: { activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'descripcion', 'unidad_medida_id'],
    include: [unidadInclude]
  })
}
