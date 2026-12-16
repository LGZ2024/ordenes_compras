import { Op } from 'sequelize'

export function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.min(Math.max(1, parseInt(query.limit, 10) || 50), 500)
  const offset = (page - 1) * limit

  const order = []
  if (query.sort) {
    const parts = query.sort.split(',')
    for (const part of parts) {
      const [field, dir] = part.startsWith('-') ? [part.slice(1), 'DESC'] : [part, 'ASC']
      if (field) order.push([field, dir])
    }
  }

  const where = {}
  for (const [key, value] of Object.entries(query)) {
    if (['page', 'limit', 'sort'].includes(key) || !value || key.startsWith('_')) continue
    where[key] = { [Op.eq]: value }
  }

  const paginationParams = { limit, offset, where }
  if (order.length > 0) paginationParams.order = order
  return paginationParams
}
