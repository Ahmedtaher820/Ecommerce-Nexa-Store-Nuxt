/**
 * @description server/handlers/reviews/reviewHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { reviewsService } from '../../services/reviewsService'
import {
  moderationSchema,
  reviewCommentCreateSchema,
  reviewCreateSchema,
  reviewListQuerySchema,
  reviewUpdateSchema
} from '../../validation/review'
import { idParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams, parseQuery } from '../../utils/parse'
import { requireAdminUser, requireAuthUser } from '../../utils/auth'

export async function listReviewsHandler(event: H3Event) {
  const query = parseQuery(event, reviewListQuerySchema)
  const result = await reviewsService.list(query)
  return ok(result.items, result.meta)
}

export async function createReviewHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const input = await parseBody(event, reviewCreateSchema)
  const review = await reviewsService.create(user.id, input)
  setResponseStatus(event, 201)
  return ok(review)
}

export async function updateReviewHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, reviewUpdateSchema)
  return ok(await reviewsService.update(user.id, id, input))
}

export async function deleteReviewHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  const asAdmin = user.role === 'admin'
  return ok(await reviewsService.remove(user.id, id, asAdmin))
}

export async function moderateReviewHandler(event: H3Event) {
  await requireAdminUser(event)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, moderationSchema)
  return ok(await reviewsService.moderate(id, input.status))
}

export async function createCommentHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, reviewCommentCreateSchema)
  const comment = await reviewsService.addComment(user.id, id, input.body)
  setResponseStatus(event, 201)
  return ok(comment)
}
