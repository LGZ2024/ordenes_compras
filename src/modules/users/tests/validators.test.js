import { describe, expect, it } from '@jest/globals'
import { loginSchema } from '../validation/auth.schema.js'
import {
  createPermisoSchema,
  setPermisoAccionesSchema,
  updatePermisoSchema
} from '../../roles/validation/permiso.schema.js'
import { createRolSchema, updateRolSchema } from '../../roles/validation/rol.schema.js'
import {
  createUsuarioSchema,
  setUsuarioEmpresasSchema,
  updateUsuarioSchema
} from '../validation/usuario.schema.js'

describe('users/RBAC schemas', () => {
  it('rejects a short password and accepts a valid user', () => {
    expect(
      createUsuarioSchema.safeParse({
        nombre_completo: 'Ana Pérez',
        usuario: 'ana',
        password: 'short',
        rol_id: 1
      }).success
    ).toBe(false)

    expect(
      createUsuarioSchema.safeParse({
        nombre_completo: 'Ana Pérez',
        usuario: 'ana',
        password: 'Secret123!',
        rol_id: 1
      }).success
    ).toBe(true)
  })

  it('normalizes an empty email to null', () => {
    const result = createUsuarioSchema.parse({
      nombre_completo: 'Ana Pérez',
      usuario: 'ana',
      correo: '',
      password: 'Secret123!',
      rol_id: 1
    })
    expect(result.correo).toBeNull()
  })

  it('requires at least one field on updates', () => {
    expect(updateUsuarioSchema.safeParse({}).success).toBe(false)
    expect(updateRolSchema.safeParse({}).success).toBe(false)
    expect(updatePermisoSchema.safeParse({}).success).toBe(false)
  })

  it('validates login, roles, companies, and permissions', () => {
    expect(loginSchema.safeParse({ user: 'ana', password: 'Secret123!' }).success).toBe(true)
    expect(loginSchema.safeParse({ user: '', password: 'Secret123!' }).success).toBe(false)
    expect(createRolSchema.safeParse({ nombre: 'admin' }).success).toBe(true)
    expect(setUsuarioEmpresasSchema.safeParse({ empresa_ids: [1, 2] }).success).toBe(true)
    expect(
      createPermisoSchema.safeParse({
        nombre: 'usuarios:gestionar',
        acciones: [{ modulo_id: 1, accion_id: 5 }]
      }).success
    ).toBe(true)
    expect(createPermisoSchema.safeParse({ nombre: 'Usuarios Gestionar' }).success).toBe(false)
    expect(
      setPermisoAccionesSchema.safeParse({ acciones: [{ modulo_id: 1, accion_id: 5 }] }).success
    ).toBe(true)
  })
})
