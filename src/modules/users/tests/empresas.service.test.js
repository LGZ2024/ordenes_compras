import { afterAll, describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { cleanupFixtures } from './helpers/cleanup.js'
import { setUsuarioEmpresas, listEmpresasActivas } from '../services/empresas.service.js'
import { Empresa } from '../../../models/empresas.js'
import { Usuario } from '../../../models/usuarios.js'
import { UsuarioEmpresa } from '../../../models/usuario_empresas.js'
import { Rol } from '../../../models/roles.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('empresas service', () => {
  afterAll(() => cleanupFixtures(['emp-', 'Empresa A 1', 'Empresa B 1']))
  it('replaces company assignments atomically', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `emp-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Empresa Test',
      usuario: `emp-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresas = await Empresa.bulkCreate([
      { nombre: `Empresa A ${suffix}`, activo: true },
      { nombre: `Empresa B ${suffix}`, activo: true }
    ])

    await setUsuarioEmpresas(
      usuario.id,
      empresas.map((empresa) => empresa.id)
    )
    expect(await UsuarioEmpresa.count({ where: { usuario_id: usuario.id } })).toBe(2)

    await expect(setUsuarioEmpresas(usuario.id, [empresas[0].id, 999999])).rejects.toMatchObject({
      statusCode: 400
    })
    expect(await UsuarioEmpresa.count({ where: { usuario_id: usuario.id } })).toBe(2)
    expect((await listEmpresasActivas()).length).toBeGreaterThanOrEqual(2)
  })
})
