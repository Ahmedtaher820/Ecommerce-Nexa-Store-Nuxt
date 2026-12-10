import { z } from 'zod'
import { paginationSchema } from './common'

export const addressSnapshotSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().min(6).max(30),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(2).max(100),
  state: z.string().max(100).optional().nullable(),
  postalCode: z.string().min(2).max(20),
  country: z.string().min(2).max(2).default('SA')
})

export const checkoutSchema = z
  .object({
    addressId: z.string().uuid().optional(),
    shippingAddress: addressSnapshotSchema.optional(),
    shippingMethod: z.enum(['standard', 'express']).default('standard'),
    paymentMethod: z.enum(['simulated_card', 'simulated_cod']).default('simulated_card'),
    couponCode: z.string().max(40).optional(),
    notes: z.string().max(500).optional(),
    idempotencyKey: z.string().uuid().optional()
  })
  .refine((data) => Boolean(data.addressId || data.shippingAddress), {
    message: 'Either addressId or shippingAddress is required'
  })

const orderStatusEnum = z.enum([
  'pending',
  'confirmed',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
])

export const orderListQuerySchema = paginationSchema.extend({
  status: orderStatusEnum.optional(),
  userId: z.string().uuid().optional()
})

export const orderStatusUpdateSchema = z.object({
  status: orderStatusEnum
})

export type CheckoutInput = z.infer<typeof checkoutSchema>
export type OrderListQuery = z.infer<typeof orderListQuerySchema>
