import { Empresa } from '../../../models/empresas.js'
import { empresaIdsDeUsuario } from '../../../shared/utils/empresaAccess.js'

export async function empresasOpciones(userId) {
  const ids = await empresaIdsDeUsuario(userId)
  if (!ids.length) return []
  return Empresa.findAll({
    where: { id: ids, activo: true },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre']
  })
}
