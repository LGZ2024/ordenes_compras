export function parseListQuery(
  query = {},
  { allowedFilters = [], allowedSorts = [], defaultSort } = {}
) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(Math.max(1, Number.parseInt(query.limit, 10) || 50), 500)
  const offset = (page - 1) * limit

  const where = {}
  for (const field of allowedFilters) {
    const value = query[field]
    if (value !== undefined && value !== null && value !== '') {
      where[field] = value
    }
  }

  const fallbackOrder = defaultSort
    ? typeof defaultSort === 'string'
      ? [[defaultSort, 'ASC']]
      : defaultSort
    : [['id', 'ASC']]
  let order = fallbackOrder
  if (query.sort) {
    const raw = String(query.sort)
    const descending = raw.startsWith('-')
    const field = descending ? raw.slice(1) : raw
    if (allowedSorts.includes(field)) {
      order = [[field, descending ? 'DESC' : 'ASC']]
    }
  }

  return { page, limit, offset, where, order }
}
