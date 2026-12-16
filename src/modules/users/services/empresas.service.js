import sequelize from '../../../db/db.js'
import { Empresa } from '../../../models/empresas.js'
import { Usuario } from '../../../models/usuarios.js'
import { UsuarioEmpresa } from '../../../models/usuario_empresas.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

export async function listEmpresasActivas() {
  return Empresa.findAll({ where: { activo: true }, order: [['nombre', 'ASC']] })
}

export async function replaceUsuarioEmpresas(usuarioId, empresaIds, transaction) {
  const uniqueIds = [...new Set(empresaIds.map((id) => Number(id)))]
  const empresas = uniqueIds.length
    ? await Empresa.findAll({ where: { id: uniqueIds }, transaction })
    : []
  if (empresas.length !== uniqueIds.length) {
    throw new ValidationError('Una o más empresas no existen')
  }

  await UsuarioEmpresa.destroy({ where: { usuario_id: usuarioId }, transaction })
  if (empresas.length) {
    await UsuarioEmpresa.bulkCreate(
      empresas.map((empresa) => ({ usuario_id: usuarioId, empresa_id: empresa.id })),
      { transaction }
    )
  }
  return empresas
}

export async function setUsuarioEmpresas(usuarioId, empresaIds) {
  const usuario = await Usuario.findByPk(usuarioId)
  if (!usuario) {
    throw new NotFoundError('Usuario no encontrado', { id: usuarioId })
  }

  return sequelize.transaction((transaction) =>
    replaceUsuarioEmpresas(usuarioId, empresaIds, transaction)
  )
}
