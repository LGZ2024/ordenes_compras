import { describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { assertEmpresaAsignada, empresaIdsDeUsuario } from '../../../shared/utils/empresaAccess.js'
import { Rol } from '../../../models/roles.js'
import { Usuario } from '../../../models/usuarios.js'
import { Empresa } from '../../../models/empresas.js'
import { UsuarioEmpresa } from '../../../models/usuario_empresas.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('empresaAccess', () => {
  it('allows assigned empresas and denies others', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `emp-acc-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Empresa Access',
      usuario: `emp-acc-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `Emp Acc ${suffix}` })
    await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id: empresa.id })

    expect(await empresaIdsDeUsuario(usuario.id)).toEqual([empresa.id])
    await expect(assertEmpresaAsignada(empresa.id, usuario.id)).resolves.toBeUndefined()
    await expect(assertEmpresaAsignada(999999, usuario.id)).rejects.toMatchObject({
      statusCode: 403
    })
  })

  it('denies everything for unassigned users', async () => {
    setupAssociations()
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `emp-none-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'No Empresa',
      usuario: `emp-none-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    expect(await empresaIdsDeUsuario(usuario.id)).toEqual([])
    await expect(assertEmpresaAsignada(1, usuario.id)).rejects.toMatchObject({
      statusCode: 403
    })
  })
})
