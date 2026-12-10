import { createError, type H3Error } from 'h3'

export type ApiErrorBody = {
  statusCode: number
  statusMessage: string
  message: string
  code?: string
  data?: unknown
}

/**
 * @description Create a consistent API error
 */
export function apiError(
  statusCode: number,
  message: string,
  options?: { code?: string; data?: unknown; statusMessage?: string }
): H3Error {
  return createError({
    statusCode,
    statusMessage: options?.statusMessage || message,
    message,
    data: {
      code: options?.code,
      details: options?.data
    }
  })
}

export function badRequest(message: string, data?: unknown) {
  return apiError(400, message, { code: 'BAD_REQUEST', data })
}

export function unauthorized(message = 'Authentication required') {
  return apiError(401, message, { code: 'UNAUTHORIZED' })
}

export function forbidden(message = 'Insufficient permissions') {
  return apiError(403, message, { code: 'FORBIDDEN' })
}

export function notFound(message = 'Resource not found') {
  return apiError(404, message, { code: 'NOT_FOUND' })
}

export function conflict(message: string, data?: unknown) {
  return apiError(409, message, { code: 'CONFLICT', data })
}

export function unprocessable(message: string, data?: unknown) {
  return apiError(422, message, { code: 'VALIDATION_ERROR', data })
}
