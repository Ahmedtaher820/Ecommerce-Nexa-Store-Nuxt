import { z } from 'zod'

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(12)
})

export const idParamSchema = z.object({
  id: z.string().uuid()
})

export const slugParamSchema = z.object({
  slug: z.string().min(1).max(160)
})

export const localeSchema = z.enum(['en', 'ar']).default('en')

export type PaginationQuery = z.infer<typeof paginationSchema>
