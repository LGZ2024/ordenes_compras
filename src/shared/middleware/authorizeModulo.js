import { isAdmin } from './authorizeRancho.js'
import { PermisoRol } from '../../schema/permisos_roles.js'
import { Modulo } from '../../schema/modulos.js'
import { generateCacheKey, getCachedData, setCachedData } from '../utils/cache.js'

async function clavesModuloPorRol(idRol) {
  const cacheKey = generateCacheKey('permisosRoles_claves_rol', idRol)
  const cached = getCachedData(cacheKey)
  if (cached) return cached
  const permisos = await PermisoRol.findAll({
    where: { id_rol: idRol, status: true },
    include: [{ model: Modulo, as: 'modulo', attributes: ['clave', 'status'] }],
    raw: true
  })
  const claves = permisos
    .filter((p) => p['modulo.status'] !== false)
    .map((p) => p['modulo.clave'])
    .filter(Boolean)
  setCachedData(cacheKey, claves)
  return claves
}

export async function obtenerModulosPermitidos(req) {
  const idRol = req.user?.id_rol
  if (!idRol) return []
  return clavesModuloPorRol(idRol)
}

export function authorizeModulo(clave) {
  return async (req, res, next) => {
    try {
      if (isAdmin(req.userRole)) {
        return next()
      }

      const idRol = req.user?.id_rol
      if (!idRol) {
        return res
          .status(403)
          .json({ error: 'ACCESO_DENEGADO', message: 'No se pudo determinar el rol del usuario' })
      }

      const claves = await clavesModuloPorRol(idRol)
      if (claves.includes(clave)) {
        return next()
      }

      return res.status(403).json({
        error: 'ACCESO_DENEGADO',
        message: 'No tienes permisos para este módulo'
      })
    } catch {
      return res.status(500).json({ error: 'Error al verificar permisos de módulo' })
    }
  }
}

export function authorizeAnyModule(clavesPermitidas) {
  return async (req, res, next) => {
    try {
      if (isAdmin(req.userRole)) {
        return next()
      }

      const idRol = req.user?.id_rol
      if (!idRol) {
        return res
          .status(403)
          .json({ error: 'ACCESO_DENEGADO', message: 'No se pudo determinar el rol del usuario' })
      }

      const claves = await clavesModuloPorRol(idRol)
      const hasAny = clavesPermitidas.some((c) => claves.includes(c))
      if (hasAny) {
        return next()
      }

      return res.status(403).json({
        error: 'ACCESO_DENEGADO',
        message: 'No tienes permisos para este módulo'
      })
    } catch {
      return res.status(500).json({ error: 'Error al verificar permisos de módulo' })
    }
  }
}

export function authorizePage(clave) {
  return async (req, res, next) => {
    try {
      if (isAdmin(req.userRole)) {
        return next()
      }
      const idRol = req.user?.id_rol
      if (!idRol) {
        return res.status(403).render('errorSesion', {
          codeError: 403,
          title: '403 - Acceso denegado',
          errorMsg: 'No se pudo determinar el rol del usuario'
        })
      }
      const claves = await clavesModuloPorRol(idRol)
      if (claves.includes(clave)) {
        return next()
      }
      return res.status(403).render('errorSesion', {
        codeError: 403,
        title: '403 - Acceso denegado',
        errorMsg: 'No tienes permisos para acceder a este módulo'
      })
    } catch {
      return res.status(500).render('errorSesion', {
        codeError: 500,
        title: '500 - Error',
        errorMsg: 'Error al verificar permisos de módulo'
      })
    }
  }
}

export async function cargarModulosPermitidos(req, res, next) {
  try {
    const modulos = isAdmin(req.userRole) ? null : await obtenerModulosPermitidos(req)
    res.locals.modulosPermitidos = modulos
    next()
  } catch {
    res.locals.modulosPermitidos = []
    next()
  }
}
