/**
 * @description server/services/authService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { usersRepository } from '../repositories/usersRepository'
import type { LoginInput, RegisterInput } from '../validation/auth'
import { hashUserPassword, verifyUserPassword } from '../utils/passwordHash'
import { createId } from '../utils/id'
import { conflict, unauthorized } from '../utils/errors'
import type { SessionUser } from '../utils/auth'

function toSessionUser(user: {
  id: string
  email: string
  fullName: string
  role: string
}): SessionUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role as SessionUser['role']
  }
}

export const authService = {
  async register(input: RegisterInput): Promise<SessionUser> {
    const existing = await usersRepository.findByEmail(input.email)
    if (existing) throw conflict('Email is already registered')

    const passwordHash = await hashUserPassword(input.password)
    const user = await usersRepository.create({
      id: createId(),
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      phone: input.phone || null,
      role: 'customer'
    })
    return toSessionUser(user)
  },

  async login(input: LoginInput): Promise<SessionUser> {
    const user = await usersRepository.findByEmail(input.email)
    if (!user) throw unauthorized('Invalid email or password')
    const ok = await verifyUserPassword(input.password, user.passwordHash)
    if (!ok) throw unauthorized('Invalid email or password')
    return toSessionUser(user)
  },

  async getProfile(userId: string) {
    const user = await usersRepository.findById(userId)
    if (!user) throw unauthorized()
    return toSessionUser(user)
  }
}
