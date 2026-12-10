/**
 * @description Newsletter subscription business logic
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import { eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { newsletterSubscribers } from '../database/schema'
import { createId } from '../utils/id'
import type { NewsletterSubscribeInput } from '../validation/newsletter'
import { conflict } from '../utils/errors'

export const newsletterService = {
  /**
   * @description Subscribe an email to the newsletter (idempotent conflict if exists)
   * @param {NewsletterSubscribeInput} input
   * @returns {Promise<{ id: string, email: string, locale: string }>}
   */
  async subscribe(input: NewsletterSubscribeInput) {
    /***************************************
     **** Section Functions Declaration ****
     **************************************/
    //#region Functions
    const db = useDb()
    const existing = await db
      .select()
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, input.email.toLowerCase()))
      .limit(1)
    if (existing[0]) throw conflict('Email is already subscribed')

    const id = createId()
    await db.insert(newsletterSubscribers).values({
      id,
      email: input.email.toLowerCase(),
      locale: input.locale || 'en'
    })
    return { id, email: input.email.toLowerCase(), locale: input.locale || 'en' }
    //#endregion
  },

  /**
   * @description List subscribers (admin)
   * @returns {Promise<Array<{ id: string, email: string, locale: string }>>}
   */
  async list() {
    const db = useDb()
    return db.select().from(newsletterSubscribers)
  }
}
