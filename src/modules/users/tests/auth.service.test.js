import { afterAll, describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from './helpers/cleanup.js'
import { login } from '../services/auth.service.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('auth service', () => {
  afterAll(() => cleanupFixtures(['auth-']))
  it('logs in an active user and rejects bad credentials', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `auth-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Auth Test',
      usuario: `auth-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const result = await login({ user: usuario.usuario, password: 'Secret123!' })
    expect(result.token.split('.')).toHaveLength(3)
    expect(result.rolNombre).toBe(rol.nombre)

    await expect(
      login({ user: usuario.usuario, password: 'wrong-password' })
    ).rejects.toMatchObject({
      statusCode: 401
    })

    await usuario.update({ activo: false })
    await expect(login({ user: usuario.usuario, password: 'Secret123!' })).rejects.toMatchObject({
      statusCode: 401
    })
  })
})
