import { describe, expect, it } from '@jest/globals'
import { parseListQuery } from '../../../shared/utils/listQuery.js'

describe('parseListQuery', () => {
  it('paginates and filters only allowed fields', () => {
    const result = parseListQuery(
      { page: '2', limit: '10', activo: 'false', hack: 'x' },
      {
        allowedFilters: ['activo'],
        allowedSorts: ['id']
      }
    )
    expect(result.page).toBe(2)
    expect(result.limit).toBe(10)
    expect(result.offset).toBe(10)
    expect(result.where).toEqual({ activo: 'false' })
  })

  it('sorts descending with a minus prefix', () => {
    expect(
      parseListQuery(
        { sort: '-usuario' },
        {
          allowedFilters: [],
          allowedSorts: ['usuario']
        }
      ).order
    ).toEqual([['usuario', 'DESC']])
  })

  it('falls back to default sort for sort fields outside the allowlist', () => {
    expect(
      parseListQuery(
        { sort: 'password' },
        {
          allowedFilters: [],
          allowedSorts: ['id']
        }
      ).order
    ).toEqual([['id', 'ASC']])
  })

  it('uses the default sort when no sort is requested', () => {
    expect(
      parseListQuery(
        {},
        { allowedFilters: [], allowedSorts: ['id'], defaultSort: [['nombre', 'ASC']] }
      ).order
    ).toEqual([['nombre', 'ASC']])
  })
})
