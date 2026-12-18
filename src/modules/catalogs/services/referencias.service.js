import { Producto } from '../../../models/productos.js'
import { Servicio } from '../../../models/servicios.js'
import { Empresa } from '../../../models/empresas.js'
import { empresaIdsDeUsuario } from '../../../shared/utils/empresaAccess.js'

const empresaInclude = [{ model: Empresa, as: 'empresa', attributes: ['id', 'nombre'] }]

// empresaId opcional: si viene, se filtra a esa empresa (solo si el usuario la tiene
// asignada; si no, lista vacía — nunca filtra a empresas ajenas al usuario).
const scopeIds = async (userId, empresaId) => {
  const ids = await empresaIdsDeUsuario(userId)
  if (!empresaId) return ids
  return ids.filter((id) => String(id) === String(empresaId))
}

export async function productosOpciones(userId, empresaId) {
  const ids = await scopeIds(userId, empresaId)
  if (!ids.length) return []
  return Producto.findAll({
    where: { empresa_id: ids, activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'sku', 'nombre', 'descripcion', 'unidad_medida_id', 'controla_inventario'],
    include: empresaInclude
  })
}

export async function serviciosOpciones(userId, empresaId) {
  const ids = await scopeIds(userId, empresaId)
  if (!ids.length) return []
  return Servicio.findAll({
    where: { empresa_id: ids, activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'descripcion', 'unidad_medida_id'],
    include: empresaInclude
  })
}
