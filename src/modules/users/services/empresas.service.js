import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { Empresa } from '../../../models/empresas.js'
import { Usuario } from '../../../models/usuarios.js'
import { UsuarioEmpresa } from '../../../models/usuario_empresas.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { assertRegimenFiscalActivo } from '../../catalogs/services/regimenesFiscales.service.js'
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

const empresaInclude = [
  {
    model: RegimenFiscal,
    as: 'regimenFiscal',
    attributes: ['id', 'codigo', 'nombre', 'tipo_persona']
  }
]

export async function listEmpresas(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'razon_social'],
    defaultSort: [['nombre', 'ASC']]
  })
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [
      { nombre: { [Op.like]: term } },
      { razon_social: { [Op.like]: term } },
      { rfc: { [Op.like]: term } }
    ]
  }
  const { rows, count } = await Empresa.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: empresaInclude
  })
  return { rows, count, page, limit }
}

export async function getEmpresa(id) {
  const empresa = await Empresa.findByPk(id, { include: empresaInclude })
  if (!empresa) throw new NotFoundError('Empresa no encontrada', { id })
  return empresa
}

export async function createEmpresa(data) {
  await assertRegimenFiscalActivo(data.regimen_fiscal_id)
  try {
    const empresa = await Empresa.create(data)
    return getEmpresa(empresa.id)
  } catch (error) {
    throw toConflict(error, 'El RFC ya existe')
  }
}

export async function updateEmpresa(id, data) {
  const empresa = await getEmpresa(id)
  if (
    data.regimen_fiscal_id !== undefined &&
    Number(data.regimen_fiscal_id ?? 0) !== Number(empresa.regimen_fiscal_id ?? 0)
  ) {
    await assertRegimenFiscalActivo(data.regimen_fiscal_id)
  }
  Object.assign(empresa, data)
  empresa.updated_at = new Date()
  try {
    await empresa.save()
    return getEmpresa(id)
  } catch (error) {
    throw toConflict(error, 'El RFC ya existe')
  }
}

export async function deactivateEmpresa(id) {
  const empresa = await getEmpresa(id)
  const asignados = await UsuarioEmpresa.count({ where: { empresa_id: empresa.id } })
  if (asignados > 0) {
    throw new ConflictError('No se puede desactivar una empresa con usuarios asignados')
  }
  empresa.activo = false
  empresa.updated_at = new Date()
  await empresa.save()
  return empresa
}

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
