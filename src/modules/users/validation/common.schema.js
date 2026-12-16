import { z } from 'zod'

export const idSchema = z.number().int().positive()

export const idsSchema = z.array(idSchema)

export function requireAtLeastOneKey(data) {
  return Object.keys(data).length > 0
}
