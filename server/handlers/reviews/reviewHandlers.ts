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
import { z } from 'zod'
import { reviewsService } from '../../services/reviewsService'
import {
  moderationSchema,
  reviewCommentCreateSchema,
  reviewCreateSchema,
  reviewListQuerySchema,
  reviewReportSchema,
  reviewUpdateSchema
} from '../../validation/review'
import { idParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams, parseQuery } from '../../utils/parse'
import { PERMISSIONS } from '../../constants/permissions'
import { requireAuthUser, requirePermission } from '../../utils/auth'
import { UserRole } from '../../../app/enums/user'

const resolveReportSchema = z.object({
  status: z.enum(['resolved', 'dismissed']).default('resolved')
})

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
  const asAdmin = user.role === UserRole.Admin || user.role === UserRole.SuperAdmin
  return ok(await reviewsService.remove(user.id, id, asAdmin))
}

/**
 * @description Report a review
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function reportReviewHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, reviewReportSchema)
  const report = await reviewsService.report(user.id, id, input.reason)
  setResponseStatus(event, 201)
  return ok(report)
}

/**
 * @description Product review rating distribution
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function productReviewStatsHandler(event: H3Event) {
  const { id } = parseParams(event, idParamSchema)
  return ok(await reviewsService.productStats(id))
}

/**
 * @description Admin list of open review reports
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function listReviewReportsHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.REVIEWS_MODERATE)
  return ok(await reviewsService.listReports('open'))
}

/**
 * @description Admin resolve/dismiss a review report
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function resolveReviewReportHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.REVIEWS_MODERATE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, resolveReportSchema)
  return ok(await reviewsService.resolveReport(id, input.status))
}

export async function moderateReviewHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.REVIEWS_MODERATE)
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
