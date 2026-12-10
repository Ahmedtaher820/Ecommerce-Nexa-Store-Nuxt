/**
 * @description HTTP handlers for newsletter subscription
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import type { H3Event } from 'h3'
import { newsletterService } from '../../services/newsletterService'
import { newsletterSubscribeSchema } from '../../validation/newsletter'
import { ok, parseBody } from '../../utils/parse'

/**
 * @description POST /api/newsletter — subscribe with validation
 * @param {H3Event} event
 * @returns {Promise<{ data: { id: string, email: string, locale: string } }>}
 */
export async function subscribeNewsletterHandler(event: H3Event) {
  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  const input = await parseBody(event, newsletterSubscribeSchema)
  const row = await newsletterService.subscribe(input)
  setResponseStatus(event, 201)
  return ok(row)
  //#endregion
}
