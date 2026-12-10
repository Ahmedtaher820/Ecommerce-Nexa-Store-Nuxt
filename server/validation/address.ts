import { z } from 'zod'

export const addressCreateSchema = z.object({
  label: z.string().min(1).max(40).default('home'),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(6).max(30),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(2).max(100),
  state: z.string().max(100).optional().nullable(),
  postalCode: z.string().min(2).max(20),
  country: z.string().min(2).max(2).default('SA'),
  isDefault: z.boolean().optional().default(false)
})

export const addressUpdateSchema = addressCreateSchema.partial()

export type AddressCreateInput = z.infer<typeof addressCreateSchema>
export type AddressUpdateInput = z.infer<typeof addressUpdateSchema>
