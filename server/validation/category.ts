import { z } from 'zod'
import { paginationSchema } from './common'

export const categoryListQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(120).optional(),
  activeOnly: z.coerce.boolean().optional().default(true)
})

export const categoryCreateSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  nameEn: z.string().min(2).max(120),
  nameAr: z.string().min(2).max(120),
  descriptionEn: z.string().optional().nullable(),
  descriptionAr: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true)
})

export const categoryUpdateSchema = categoryCreateSchema.partial()

export type CategoryListQuery = z.infer<typeof categoryListQuerySchema>
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>
