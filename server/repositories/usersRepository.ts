/**
 * @description server/repositories/usersRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { users, type NewUser, type User } from '../database/schema'

export const usersRepository = {
  async findByEmail(email: string): Promise<User | undefined> {
    const db = useDb()
    return db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase())
    })
  },

  async findById(id: string): Promise<User | undefined> {
    const db = useDb()
    return db.query.users.findFirst({
      where: eq(users.id, id)
    })
  },

  async create(data: NewUser): Promise<User> {
    const db = useDb()
    const [row] = await db
      .insert(users)
      .values({ ...data, email: data.email.toLowerCase() })
      .returning()
    if (!row) throw new Error('Failed to create user')
    return row
  },

  async list(limit = 50, offset = 0): Promise<User[]> {
    const db = useDb()
    return db.select().from(users).limit(limit).offset(offset)
  },

  async count(): Promise<number> {
    const db = useDb()
    const rows = await db.select().from(users)
    return rows.length
  }
}
