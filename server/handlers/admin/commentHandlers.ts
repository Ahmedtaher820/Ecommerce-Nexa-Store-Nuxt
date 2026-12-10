/**
 * @description Admin review-comment moderation handlers with RBAC
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { count, desc, eq } from 'drizzle-orm'
import { useDb } from '../../database/client'
import { reviewComments } from '../../database/schema'
import { moderationSchema } from '../../validation/review'
import { idParamSchema, paginationSchema } from '../../validation/common'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { ok, parseBody, parseParams, parseQuery } from '../../utils/parse'
import { notFound } from '../../utils/errors'
import { buildPaginationMeta, normalizePagination } from '../../utils/pagination'

export async function listCommentsHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.REVIEWS_MODERATE)
  const query = parseQuery(event, paginationSchema)
  const db = useDb()
  const { page, pageSize, offset, limit } = normalizePagination(query)
  const [totalRow] = await db.select({ value: count() }).from(reviewComments)
  const items = await db.query.reviewComments.findMany({
    orderBy: [desc(reviewComments.createdAt)],
    limit,
    offset,
    with: { user: true, review: true }
  })
  return ok(items, buildPaginationMeta(totalRow?.value || 0, page, pageSize))
}

export async function moderateCommentHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.REVIEWS_MODERATE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, moderationSchema)
  const db = useDb()
  await db.update(reviewComments).set({ status: input.status }).where(eq(reviewComments.id, id))
  const [row] = await db.select().from(reviewComments).where(eq(reviewComments.id, id)).limit(1)
  if (!row) throw notFound('Comment not found')
  return ok(row)
}
