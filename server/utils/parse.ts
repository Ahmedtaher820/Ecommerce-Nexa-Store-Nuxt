import type { H3Event } from 'h3'
import type { z, ZodTypeAny } from 'zod'
import { unprocessable } from './errors'

/**
 * @description Parse and validate request body with Zod
 */
export async function parseBody<S extends ZodTypeAny>(
  event: H3Event,
  schema: S
): Promise<z.output<S>> {
  const body = await readBody(event)
  const result = schema.safeParse(body)
  if (!result.success) {
    throw unprocessable('Validation failed', result.error.flatten())
  }
  return result.data
}

/**
 * @description Parse and validate query with Zod
 */
export function parseQuery<S extends ZodTypeAny>(event: H3Event, schema: S): z.output<S> {
  const query = getQuery(event)
  const result = schema.safeParse(query)
  if (!result.success) {
    throw unprocessable('Invalid query parameters', result.error.flatten())
  }
  return result.data
}

/**
 * @description Parse route params with Zod
 */
export function parseParams<S extends ZodTypeAny>(event: H3Event, schema: S): z.output<S> {
  const result = schema.safeParse(event.context.params || getRouterParams(event))
  if (!result.success) {
    throw unprocessable('Invalid route parameters', result.error.flatten())
  }
  return result.data
}

/**
 * @description Standard success envelope
 */
export function ok<T>(data: T, meta?: unknown) {
  return meta === undefined ? { data } : { data, meta }
}
