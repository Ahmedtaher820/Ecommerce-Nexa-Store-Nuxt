import { z } from 'zod'

export const couponCreateSchema = z.object({
  code: z.string().min(2).max(40),
  type: z.enum(['percent', 'fixed']),
  value: z.number().positive(),
  minSubtotal: z.number().min(0).optional().default(0),
  usageLimit: z.number().int().positive().optional().nullable(),
  isActive: z.boolean().optional().default(true)
})

export const couponUpdateSchema = couponCreateSchema.partial()
export type CouponCreateInput = z.infer<typeof couponCreateSchema>
export type CouponUpdateInput = z.infer<typeof couponUpdateSchema>
