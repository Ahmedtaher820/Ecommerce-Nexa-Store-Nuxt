import { z } from 'zod'
import { imageUrlSchema, paginationSchema } from './common'

export const productSortSchema = z
  .enum(['newest', 'price_asc', 'price_desc', 'rating', 'popularity'])
  .default('newest')

export const productListQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(120).optional(),
  category: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  brand: z.string().trim().max(120).optional(),
  availability: z.enum(['in_stock', 'out_of_stock']).optional(),
  featured: z.coerce.boolean().optional(),
  trending: z.coerce.boolean().optional(),
  newArrival: z.coerce.boolean().optional(),
  sort: productSortSchema.optional(),
  locale: z.enum(['en', 'ar']).optional().default('en')
})

export const productCreateSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  categoryId: z.string().uuid(),
  nameEn: z.string().min(2).max(180),
  nameAr: z.string().min(2).max(180),
  descriptionEn: z.string().min(10),
  descriptionAr: z.string().min(10),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  images: z
    .array(
      z.object({
        url: imageUrlSchema,
        altEn: z.string().optional(),
        altAr: z.string().optional(),
        sortOrder: z.number().int().optional(),
        isPrimary: z.boolean().optional()
      })
    )
    .optional()
    .default([]),
  variants: z
    .array(
      z.object({
        sku: z.string().min(2).max(64),
        colorEn: z.string().optional(),
        colorAr: z.string().optional(),
        colorHex: z.string().optional(),
        size: z.string().optional(),
        stock: z.number().int().min(0).default(0),
        priceOverride: z.number().positive().optional().nullable()
      })
    )
    .optional()
    .default([])
})

export const productUpdateSchema = productCreateSchema.partial()

export type ProductListQuery = z.input<typeof productListQuerySchema>
export type ProductCreateInput = z.infer<typeof productCreateSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
