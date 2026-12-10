/**
 * @description server/handlers/auth/authHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { authService } from '../../services/authService'
import { loginSchema, registerSchema } from '../../validation/auth'
import { ok, parseBody } from '../../utils/parse'
import { requireAuthUser } from '../../utils/auth'

export async function registerHandler(event: H3Event) {
  const input = await parseBody(event, registerSchema)
  const user = await authService.register(input)
  await setUserSession(event, { user })
  setResponseStatus(event, 201)
  return ok(user)
}

export async function loginHandler(event: H3Event) {
  const input = await parseBody(event, loginSchema)
  const user = await authService.login(input)
  await setUserSession(event, { user })
  return ok(user)
}

export async function logoutHandler(event: H3Event) {
  await clearUserSession(event)
  return ok({ success: true })
}

export async function meHandler(event: H3Event) {
  const sessionUser = await requireAuthUser(event)
  const user = await authService.getProfile(sessionUser.id)
  return ok(user)
}
