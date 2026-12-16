import { PermisoEmpresa } from '../../schema/permisos_empresa.js'
import { PermisoRancho } from '../../schema/permisos_rancho.js'
import { generateCacheKey, getCachedData, setCachedData } from '../utils/cache.js'

const ADMIN_ROLES = ['master', 'master_visual']

export function isAdmin(role) {
  return ADMIN_ROLES.includes(role)
}

export async function obtenerEmpresasPermitidas(userId) {
  const cacheKey = generateCacheKey('permisosEmpresa_empresas_user', userId)
  const cached = getCachedData(cacheKey)
  if (cached) return cached
  const permisosEmpresa = await PermisoEmpresa.findAll({
    where: { usuario_id: userId, status: true },
    attributes: ['empresa_id'],
    raw: true
  })
  const empresas = permisosEmpresa.map((p) => p.empresa_id)
  setCachedData(cacheKey, empresas)
  return empresas
}

export async function obtenerRanchossPermitidos(userId) {
  const permisosRanchos = await PermisoRancho.findAll({
    where: { usuario_id: userId, status: true },
    attributes: ['rancho_id'],
    raw: true
  })
  const ranchosPermitidos = permisosRanchos.map((r) => r.rancho_id)
  return ranchosPermitidos
}

// middleware para autorizar rancho o empresas
export function authorizeRancho(model) {
  return async (req, res, next) => {
    try {
      if (isAdmin(req.userRole)) {
        return next()
      }

      let ranchoGeneralId = null

      if (model) {
        const entity = await model.findByPk(req.params.id, { attributes: ['rancho_id'] })
        if (!entity) {
          return res.status(404).json({ error: 'Registro no encontrado' })
        }
        ranchoGeneralId = entity.rancho_id
      } else {
        const ranchoId = req.body.rancho_id ?? req.query.rancho_id ?? req.params.rancho_id
        if (!ranchoId) {
          return res.status(400).json({ error: 'rancho_id es requerido para autorizacion' })
        }
        ranchoGeneralId = ranchoId
      }

      if (!ranchoGeneralId) {
        return res.status(400).json({ error: 'rancho_id no válido' })
      }

      const ranchosPermitidos = await obtenerRanchossPermitidos(req.user.id)
      if (!ranchosPermitidos.includes(ranchoGeneralId)) {
        return denied(res, 'No tienes permiso para acceder a este rancho')
      }

      next()
    } catch {
      return res.status(500).json({ error: 'Error al verificar permisos' })
    }
  }
}

export function authorizeEmpresa(model) {
  return async (req, res, next) => {
    try {
      if (isAdmin(req.userRole)) {
        return next()
      }

      let empresaId = null

      if (model) {
        const entity = await model.findByPk(req.params.id, { attributes: ['empresa_id'] })
        if (!entity) {
          return res.status(404).json({ error: 'Registro no encontrado' })
        }
        empresaId = entity.empresa_id
      } else {
        const empresaIdParam = req.body.empresa_id ?? req.query.empresa_id ?? req.params.empresa_id
        if (!empresaIdParam) {
          return res.status(400).json({ error: 'empresa_id es requerido para autorizacion' })
        }
        empresaId = empresaIdParam
      }

      if (!empresaId) {
        return res.status(400).json({ error: 'empresa_id no válido' })
      }

      const empresasPermitidas = await obtenerEmpresasPermitidas(req.user.id)
      if (!empresasPermitidas.includes(empresaId)) {
        return denied(res, 'No tienes permiso para acceder a esta empresa')
      }

      next()
    } catch {
      return res.status(500).json({ error: 'Error al verificar permisos' })
    }
  }
}

// middleware para autorizar rancho o empresas en filtros
export async function authorizeRanchoFilter(req, res, next) {
  try {
    if (isAdmin(req.userRole)) {
      req.ranchosPermitidos = null
      req.empresasPermitidas = null
      return next()
    }

    const empresasPermitidas = await obtenerEmpresasPermitidas(req.user.id)
    const ranchosPermitidos = await obtenerRanchossPermitidos(req.user.id)

    console.log('empresasPermitidas authorizeRanchoFilter', empresasPermitidas)
    console.log('ranchosPermitidos authorizeRanchoFilter', ranchosPermitidos)

    if (ranchosPermitidos.length === 0) {
      return denied(res, 'No tienes permiso para ningún rancho')
    }

    const requestedRanchoGeneral = req.query.id_rancho ? parseInt(req.query.id_rancho, 10) : null
    const requestedEmpresa = req.query.empresa_id ? parseInt(req.query.empresa_id, 10) : null

    if (requestedRanchoGeneral && !ranchosPermitidos.includes(requestedRanchoGeneral)) {
      return denied(res, 'No tienes permiso para este rancho')
    }
    if (requestedEmpresa && !empresasPermitidas.includes(requestedEmpresa)) {
      return denied(res, 'No tienes permiso para esta empresa')
    }

    req.empresasPermitidas = empresasPermitidas
    req.ranchosPermitidos = ranchosPermitidos
    next()
  } catch {
    return res.status(500).json({ error: 'Error al verificar permisos' })
  }
}

function denied(res, message) {
  return res.status(403).json({ error: 'ACCESO_DENEGADO', message })
}
