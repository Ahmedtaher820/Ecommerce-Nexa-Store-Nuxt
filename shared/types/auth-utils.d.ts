import type { UserRoleValue } from '../../app/enums/user'

declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    fullName: string
    role: UserRoleValue
  }

  interface UserSession {
    user?: User
  }
}

export {}
