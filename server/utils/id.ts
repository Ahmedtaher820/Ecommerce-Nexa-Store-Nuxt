import { randomUUID } from 'node:crypto'

/**
 * @description Generate a URL-safe unique id
 * @returns {string}
 */
export function createId(): string {
  return randomUUID()
}
