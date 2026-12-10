import { z } from 'zod'

export const cartAddSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().optional().nullable(),
  quantity: z.number().int().min(1).max(20).default(1)
})

export const cartUpdateQtySchema = z.object({
  quantity: z.number().int().min(1).max(20)
})

export type CartAddInput = z.infer<typeof cartAddSchema>
export type CartUpdateQtyInput = z.infer<typeof cartUpdateQtySchema>
