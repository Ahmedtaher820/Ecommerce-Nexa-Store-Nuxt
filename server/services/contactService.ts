/**
 * @description Persist contact form messages
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import { randomUUID } from 'node:crypto'
import { desc } from 'drizzle-orm'
import { contactMessages } from '../database/schema'
import { useDb } from '../database/client'
import type { ContactMessageInput } from '../validation/contact'

export const contactService = {
  /**
   * @description Store a contact message and return the saved row summary
   * @param {ContactMessageInput} input
   * @returns {Promise<{ id: string, email: string, createdAt: Date }>}
   */
  async create(input: ContactMessageInput) {
    const db = useDb()
    const id = randomUUID()
    const createdAt = new Date()
    await db.insert(contactMessages).values({
      id,
      name: input.name,
      email: input.email.toLowerCase(),
      subject: input.subject,
      message: input.message,
      locale: input.locale || 'en',
      createdAt
    })
    return { id, email: input.email.toLowerCase(), createdAt }
  },

  /**
   * @description List recent contact messages (admin/debug)
   * @param {number} [limit]
   * @returns {Promise<Array<typeof contactMessages.$inferSelect>>}
   */
  async listRecent(limit = 50) {
    const db = useDb()
    return db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt))
      .limit(limit)
  }
}
