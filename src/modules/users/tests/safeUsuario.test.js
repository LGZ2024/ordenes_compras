import { describe, expect, it } from '@jest/globals'
import { safeUsuario } from '../utils/safeUsuario.js'

describe('safeUsuario', () => {
  it('removes sensitive fields and trims relations', () => {
    const safe = safeUsuario({
      id: 1,
      usuario: 'ana',
      password: 'hash',
      rol: { id: 2, nombre: 'admin', created_at: 'x' },
      empresas: [{ id: 3, nombre: 'Demo', rfc: 'X' }]
    })

    expect(safe.password).toBeUndefined()
    expect(safe.rol).toEqual({ id: 2, nombre: 'admin' })
    expect(safe.empresas).toEqual([{ id: 3, nombre: 'Demo' }])
  })

  it('returns null for null', () => {
    expect(safeUsuario(null)).toBeNull()
  })
})
