import bcrypt from 'bcryptjs'

const ROUNDS = 10

/**
 * @description Hash a plain password
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashUserPassword(password: string): Promise<string> {
  return bcrypt.hash(password, ROUNDS)
}

/**
 * @description Verify plain password against hash
 * @param {string} password
 * @param {string} passwordHash
 * @returns {Promise<boolean>}
 */
export async function verifyUserPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash)
}
