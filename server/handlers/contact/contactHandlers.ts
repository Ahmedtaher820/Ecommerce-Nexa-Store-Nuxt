/**
 * @description HTTP handlers for public contact form
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import type { H3Event } from 'h3'
import { contactService } from '../../services/contactService'
import { contactMessageSchema } from '../../validation/contact'
import { ok, parseBody } from '../../utils/parse'

/**
 * @description POST /api/contact — validate and store a contact message
 * @param {H3Event} event
 * @returns {Promise<{ data: { id: string, email: string } }>}
 */
export async function createContactMessageHandler(event: H3Event) {
  const input = await parseBody(event, contactMessageSchema)
  const row = await contactService.create(input)
  return ok({ id: row.id, email: row.email })
}
