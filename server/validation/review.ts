import { z } from 'zod'
import { paginationSchema } from './common'

export const reviewListQuerySchema = paginationSchema.extend({
  productId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  sort: z.enum(['newest', 'oldest', 'rating_high', 'rating_low']).optional().default('newest'),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional()
})

export const reviewReportSchema = z.object({
  reason: z.string().min(5).max(500)
})

export const reviewCreateSchema = z.object({
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(160).optional(),
  body: z.string().min(5).max(2000)
})

export const reviewUpdateSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().max(160).optional().nullable(),
  body: z.string().min(5).max(2000).optional()
})

export const reviewCommentCreateSchema = z.object({
  body: z.string().min(2).max(1000)
})

export const moderationSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected'])
})

export type ReviewListQuery = z.infer<typeof reviewListQuerySchema>
export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>
export type ReviewUpdateInput = z.infer<typeof reviewUpdateSchema>
