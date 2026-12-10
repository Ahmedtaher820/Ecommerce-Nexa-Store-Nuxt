import type { UserRoleValue } from '~/enums/user'

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: UserRoleValue
}

export interface LoginFormData {
  email: string
  password: string
}

export interface RegisterFormData {
  email: string
  password: string
  fullName: string
  phone?: string
}

export interface ApiSuccess<T> {
  data: T
  meta?: unknown
}
