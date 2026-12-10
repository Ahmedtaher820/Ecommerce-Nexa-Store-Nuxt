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

/** Absolute http(s) URL or site-relative path (e.g. /images/...) */
export const imageUrlSchema = z
  .string()
  .min(1)
  .refine((value) => value.startsWith('/') || /^https?:\/\//i.test(value), {
    message: 'Image URL must be http(s) or a path starting with /'
  })

export type PaginationQuery = z.infer<typeof paginationSchema>
