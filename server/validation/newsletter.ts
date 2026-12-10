/**
 * @description Newsletter subscription validation schemas
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import { z } from 'zod'

export const newsletterSubscribeSchema = z.object({
  email: z.string().email().max(180),
  locale: z.enum(['en', 'ar']).optional().default('en')
})

export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>
