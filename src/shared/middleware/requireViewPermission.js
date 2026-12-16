export function requireViewPermission(nombre) {
  return (req, res, next) => {
    if (!req.viewPermisos?.includes(nombre)) {
      return res.redirect('/app')
    }
    next()
  }
}

export function requireAnyViewPermission(nombres) {
  return (req, res, next) => {
    if (!nombres.some((nombre) => req.viewPermisos?.includes(nombre))) {
      return res.redirect('/app')
    }
    next()
  }
}
