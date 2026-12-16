export function safeUsuario(usuario) {
  if (!usuario) return null

  const data = typeof usuario.get === 'function' ? usuario.get({ plain: true }) : { ...usuario }
  const { password: _password, ...safe } = data

  if (safe.rol) {
    safe.rol = { id: safe.rol.id, nombre: safe.rol.nombre }
  }

  if (Array.isArray(safe.empresas)) {
    safe.empresas = safe.empresas.map((empresa) => ({ id: empresa.id, nombre: empresa.nombre }))
  }

  return safe
}
