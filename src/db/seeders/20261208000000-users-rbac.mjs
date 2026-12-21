import { Rol } from '../../models/roles.js'
import { Modulo } from '../../models/modulos.js'
import { Accion } from '../../models/acciones.js'
import { Permiso } from '../../models/permisos.js'
import { RolPermiso } from '../../models/rol_permisos.js'
import { PermisoAccion } from '../../models/permiso_acciones.js'
import { Empresa } from '../../models/empresas.js'
import { Usuario } from '../../models/usuarios.js'
import { UsuarioEmpresa } from '../../models/usuario_empresas.js'

const roles = [
  ['admin', 'Administración completa del sistema'],
  ['compras', 'Gestión de compras'],
  ['almacen', 'Gestión de almacén'],
  ['finanzas', 'Gestión financiera']
]

const modulos = [
  ['usuarios', 'Administración de usuarios'],
  ['roles', 'Administración de roles'],
  ['permisos', 'Administración de permisos'],
  ['empresas', 'Administración de empresas']
]

const acciones = ['leer', 'crear', 'actualizar', 'eliminar', 'gestionar', 'aprobar', 'seleccionar']

const permisos = [
  ['usuarios:gestionar', 'Gestionar usuarios', 'usuarios'],
  ['roles:gestionar', 'Gestionar roles', 'roles'],
  ['permisos:gestionar', 'Gestionar permisos', 'permisos'],
  ['empresas:gestionar', 'Gestionar empresas', 'empresas']
]

export async function up() {
  for (const [nombre, descripcion] of roles) {
    await Rol.findOrCreate({ where: { nombre }, defaults: { descripcion } })
  }

  for (const [nombre, descripcion] of modulos) {
    await Modulo.findOrCreate({ where: { nombre }, defaults: { descripcion } })
  }

  for (const nombre of acciones) {
    await Accion.findOrCreate({ where: { nombre } })
  }

  for (const [nombre, descripcion, moduloNombre] of permisos) {
    const [permiso] = await Permiso.findOrCreate({
      where: { nombre },
      defaults: { descripcion }
    })
    const modulo = await Modulo.findOne({ where: { nombre: moduloNombre } })
    const accion = await Accion.findOne({ where: { nombre: 'gestionar' } })
    await PermisoAccion.findOrCreate({
      where: { permiso_id: permiso.id, modulo_id: modulo.id, accion_id: accion.id }
    })
  }

  const admin = await Rol.findOne({ where: { nombre: 'admin' } })
  const adminPermisos = await Permiso.findAll({
    where: { nombre: permisos.map(([nombre]) => nombre) }
  })
  for (const permiso of adminPermisos) {
    await RolPermiso.findOrCreate({ where: { rol_id: admin.id, permiso_id: permiso.id } })
  }

  let empresa = null
  if (process.env.SEED_EMPRESA_NOMBRE) {
    const [seededEmpresa] = await Empresa.findOrCreate({
      where: { nombre: process.env.SEED_EMPRESA_NOMBRE }
    })
    empresa = seededEmpresa
  }

  if (!process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD.length < 8) {
    console.warn(
      '⚠️  SEED_ADMIN_PASSWORD ausente o menor a 8 caracteres; se omite el usuario administrador'
    )
    return
  }

  const [usuario] = await Usuario.findOrCreate({
    where: { usuario: process.env.SEED_ADMIN_USER || 'admin' },
    defaults: {
      nombre_completo: process.env.SEED_ADMIN_NAME || 'Administrador',
      correo: process.env.SEED_ADMIN_EMAIL || null,
      password: process.env.SEED_ADMIN_PASSWORD,
      rol_id: admin.id
    }
  })

  if (empresa) {
    await UsuarioEmpresa.findOrCreate({
      where: { usuario_id: usuario.id, empresa_id: empresa.id }
    })
  }
}

export async function down() {}
