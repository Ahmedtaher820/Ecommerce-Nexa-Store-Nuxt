/**
 * @description Contact form validation schemas
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import { z } from 'zod'

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(4000),
  locale: z.enum(['en', 'ar']).optional().default('en')
})

export type ContactMessageInput = z.infer<typeof contactMessageSchema>
