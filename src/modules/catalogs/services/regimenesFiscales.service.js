import { Op } from 'sequelize'
import sequelize from '../../../db/db.js'
import { RegimenFiscal } from '../../../models/regimenes_fiscales.js'
import { Proveedor } from '../../../models/proveedores.js'
import { Empresa } from '../../../models/empresas.js'
import { FacturaProveedor } from '../../../models/facturas_proveedor.js'
import { parseListQuery } from '../../../shared/utils/listQuery.js'
import { toConflict } from '../../../shared/utils/toConflict.js'
import { NotFoundError, ValidationError } from '../../../shared/utils/CustomError.js'

export async function listRegimenesFiscales(query = {}) {
  const { page, limit, offset, where, order } = parseListQuery(query, {
    allowedFilters: ['activo', 'tipo_persona'],
    allowedSorts: ['codigo', 'nombre', 'tipo_persona'],
    defaultSort: [
      ['tipo_persona', 'ASC'],
      ['codigo', 'ASC']
    ]
  })

  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo))
  }
  if (query.search) {
    const term = `%${query.search}%`
    where[Op.or] = [{ codigo: { [Op.like]: term } }, { nombre: { [Op.like]: term } }]
  }

  const { rows, count } = await RegimenFiscal.findAndCountAll({ where, order, limit, offset })
  return { rows, count, page, limit }
}

export async function getRegimenFiscal(id) {
  const regimen = await RegimenFiscal.findByPk(id)
  if (!regimen) throw new NotFoundError('Régimen fiscal no encontrado', { id })
  return regimen
}

export async function assertRegimenFiscalActivo(regimenId) {
  if (regimenId == null) return null
  const regimen = await RegimenFiscal.findByPk(regimenId)
  if (!regimen) throw new ValidationError('El régimen fiscal no existe')
  if (!regimen.activo) throw new ValidationError('El régimen fiscal está inactivo')
  return regimen
}

export async function createRegimenFiscal(data) {
  try {
    return await RegimenFiscal.create(data)
  } catch (error) {
    throw toConflict(error, 'Ya existe ese código para ese tipo de persona')
  }
}

export async function updateRegimenFiscal(id, data) {
  const regimen = await getRegimenFiscal(id)
  const cambiaIdentidad =
    (data.codigo !== undefined && data.codigo !== regimen.codigo) ||
    (data.tipo_persona !== undefined && data.tipo_persona !== regimen.tipo_persona)
  if (cambiaIdentidad) {
    try {
      return await sequelize.transaction(async (transaction) => {
        const bloqueado = await RegimenFiscal.findByPk(id, { transaction, lock: true })
        if (!bloqueado) throw new NotFoundError('Régimen fiscal no encontrado', { id })
        const [enProveedores, enEmpresas, enFacturasEmisor, enFacturasReceptor] = await Promise.all(
          [
            Proveedor.count({ where: { regimen_fiscal_id: regimen.id }, transaction }),
            Empresa.count({ where: { regimen_fiscal_id: regimen.id }, transaction }),
            FacturaProveedor.count({
              where: { regimen_fiscal_emisor_id: regimen.id },
              transaction
            }),
            FacturaProveedor.count({
              where: { regimen_fiscal_receptor_id: regimen.id },
              transaction
            })
          ]
        )
        if (enProveedores + enEmpresas + enFacturasEmisor + enFacturasReceptor > 0) {
          throw new ValidationError(
            'El régimen fiscal está en uso; no se puede cambiar código ni tipo'
          )
        }
        Object.assign(bloqueado, data)
        bloqueado.updated_at = new Date()
        await bloqueado.save({ transaction })
        return bloqueado
      })
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) throw error
      throw toConflict(error, 'Ya existe ese código para ese tipo de persona')
    }
  }
  Object.assign(regimen, data)
  regimen.updated_at = new Date()
  try {
    await regimen.save()
    return regimen
  } catch (error) {
    throw toConflict(error, 'Ya existe ese código para ese tipo de persona')
  }
}

export async function deactivateRegimenFiscal(id) {
  const regimen = await getRegimenFiscal(id)
  regimen.activo = false
  regimen.updated_at = new Date()
  await regimen.save()
  return regimen
}

export async function regimenesFiscalesOpciones() {
  return RegimenFiscal.findAll({
    where: { activo: true },
    order: [
      ['tipo_persona', 'ASC'],
      ['codigo', 'ASC']
    ],
    attributes: ['id', 'codigo', 'nombre', 'tipo_persona']
  })
}
