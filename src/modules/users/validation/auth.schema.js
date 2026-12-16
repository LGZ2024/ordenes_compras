import { z } from 'zod'

export const loginSchema = z.object({
  user: z.string().trim().min(1).max(50),
  password: z.string().min(8).max(72)
})
