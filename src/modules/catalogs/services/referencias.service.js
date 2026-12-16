import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { Empresa } from '../../../models/empresas.js'
import { empresaIdsDeUsuario } from '../../../shared/utils/empresaAccess.js'

const empresaInclude = [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]

export async function productosOpciones(userId) {
  const ids = await empresaIdsDeUsuario(userId)
  if (!ids.length) return []
  return Producto.findAll({
    where: { empresa_id: ids, activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'sku', 'nombre', 'unidad_medida_id'],
    include: empresaInclude
  })
}

export async function serviciosOpciones(userId) {
  const ids = await empresaIdsDeUsuario(userId)
  if (!ids.length) return []
  return Servicio.findAll({
    where: { empresa_id: ids, activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'unidad_medida_id'],
    include: empresaInclude
  })
}
