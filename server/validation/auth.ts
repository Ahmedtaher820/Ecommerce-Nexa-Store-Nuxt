import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(6).max(30).optional()
})

export const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(1).max(128)
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
