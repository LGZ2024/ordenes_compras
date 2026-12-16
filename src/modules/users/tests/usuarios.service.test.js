import { afterAll, describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from './helpers/cleanup.js'
import {
  createUsuario,
  deactivateUsuario,
  getUsuario,
  listUsuarios,
  updateUsuario
} from '../services/usuarios.service.js'
import { Rol } from '../../../models/roles.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('usuarios service', () => {
  afterAll(() => cleanupFixtures(['users-', 'user-', 'dup-', 'self-', 'act-', 'esc-']))
  it('creates, searches, updates, and deactivates users', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `users-${suffix}` })
    const created = await createUsuario({
      nombre_completo: 'Usuario Test',
      usuario: `user-${suffix}`,
      correo: `user-${suffix}@example.com`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    expect(created.password).not.toBe('Secret123!')
    expect((await listUsuarios({ search: `user-${suffix}` })).count).toBe(1)
    expect((await getUsuario(created.id)).rol.id).toBe(rol.id)

    const updated = await updateUsuario(created.id, { departamento: 'Compras' })
    expect(updated.departamento).toBe('Compras')

    await expect(deactivateUsuario(created.id, created.id)).rejects.toMatchObject({
      statusCode: 409
    })

    const deactivated = await deactivateUsuario(created.id, 999999)
    expect(deactivated.activo).toBe(false)
  })

  it('returns 409 for duplicate username or email', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `dup-${suffix}` })
    await createUsuario({
      nombre_completo: 'Dup One',
      usuario: `dup-${suffix}`,
      correo: `dup-${suffix}@example.com`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await expect(
      createUsuario({
        nombre_completo: 'Dup Two',
        usuario: `dup-${suffix}`,
        correo: `dup-${suffix}@example.com`,
        password: 'Secret123!',
        rol_id: rol.id
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      message: `El usuario dup-${suffix} ya existe`
    })

    await expect(
      createUsuario({
        nombre_completo: 'Dup Three',
        usuario: `dup-other-${suffix}`,
        correo: `dup-${suffix}@example.com`,
        password: 'Secret123!',
        rol_id: rol.id
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      message: `El correo dup-${suffix}@example.com ya está registrado`
    })
  })

  it('blocks self-deactivation through update', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `self-${suffix}` })
    const user = await createUsuario({
      nombre_completo: 'Self User',
      usuario: `self-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    await expect(updateUsuario(user.id, { activo: false }, user.id)).rejects.toMatchObject({
      statusCode: 409
    })
    expect((await getUsuario(user.id)).activo).toBe(true)
  })

  it('blocks self-escalation of rol and empresas', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `esc-${suffix}` })
    const targetRol = await Rol.create({ nombre: `esc-target-${suffix}` })
    const user = await createUsuario({
      nombre_completo: 'Esc User',
      usuario: `esc-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    // cambiar el propio rol ->400 (antes: permitido = escalacion)
    await expect(updateUsuario(user.id, { rol_id: targetRol.id }, user.id)).rejects.toMatchObject({
      statusCode: 400
    })

    // empresa_ids en el propio usuario ->400
    await expect(updateUsuario(user.id, { empresa_ids: [1] }, user.id)).rejects.toMatchObject({
      statusCode: 400
    })

    // otro operador sí puede cambiarle el rol
    const otherRol = await Rol.create({ nombre: `esc-other-${suffix}` })
    const updated = await updateUsuario(user.id, { rol_id: otherRol.id }, 999999)
    expect(updated.rol_id).toBe(otherRol.id)
  })

  it('rejects a non-numeric rol_id filter with 400', async () => {
    await expect(listUsuarios({ rol_id: 'abc' })).rejects.toMatchObject({ statusCode: 400 })
  })

  it("interprets activo='1'/'0' as boolean filters", async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `act-${suffix}` })
    const user = await createUsuario({
      nombre_completo: 'Activo Test',
      usuario: `act-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    expect((await listUsuarios({ search: `act-${suffix}`, activo: '1' })).count).toBe(1)

    await updateUsuario(user.id, { activo: false })
    expect((await listUsuarios({ search: `act-${suffix}`, activo: '1' })).count).toBe(0)
    expect((await listUsuarios({ search: `act-${suffix}`, activo: '0' })).count).toBe(1)
  })

  it('keeps an unchanged inactive rol on update but rejects switching to one', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `rol-off-${suffix}` })
    const user = await createUsuario({
      nombre_completo: 'Rol Off Test',
      usuario: `rol-off-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await rol.update({ activo: false })

    const updated = await updateUsuario(user.id, { rol_id: rol.id, departamento: 'X' })
    expect(updated.rol_id).toBe(rol.id)

    const otherRol = await Rol.create({ nombre: `rol-off2-${suffix}` })
    await otherRol.update({ activo: false })
    await expect(updateUsuario(user.id, { rol_id: otherRol.id })).rejects.toMatchObject({
      statusCode: 400
    })
  })
})
