import { UsuarioEmpresa } from '../../models/usuario_empresas.js'
import { Empresa } from '../../models/empresas.js'
import { ForbiddenError, ValidationError } from './CustomError.js'

export async function empresaIdsDeUsuario(userId, transaction) {
  if (!userId) return []
  const rows = await UsuarioEmpresa.findAll({
    where: { usuario_id: userId },
    attributes: ['empresa_id'],
    ...(transaction ? { transaction } : {})
  })
  if (!rows.length) return []
  const activas = await Empresa.findAll({
    where: { id: rows.map((row) => row.empresa_id), activo: true },
    attributes: ['id'],
    ...(transaction ? { transaction } : {})
  })
  return activas.map((empresa) => empresa.id)
}

export async function assertEmpresaAsignada(empresaId, userId, transaction) {
  const ids = await empresaIdsDeUsuario(userId, transaction)
  if (!ids.includes(Number(empresaId))) {
    throw new ForbiddenError('Empresa no asignada')
  }
}

export async function empresaScope(userId, requestedId, transaction) {
  const ids = await empresaIdsDeUsuario(userId, transaction)
  if (!ids.length) return { vacio: true, ids: [] }
  if (requestedId !== undefined && requestedId !== null && requestedId !== '') {
    const empresaId = Number(requestedId)
    if (!Number.isInteger(empresaId)) {
      throw new ValidationError('Filtro empresa_id inválido')
    }
    if (!ids.includes(empresaId)) {
      throw new ForbiddenError('Empresa no asignada')
    }
    return { vacio: false, ids: [empresaId] }
  }
  return { vacio: false, ids }
}
