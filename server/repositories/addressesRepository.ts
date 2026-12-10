/**
 * @description server/repositories/addressesRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { addresses } from '../database/schema'
import type { AddressCreateInput, AddressUpdateInput } from '../validation/address'
import { createId } from '../utils/id'

export const addressesRepository = {
  async listByUser(userId: string) {
    const db = useDb()
    return db.select().from(addresses).where(eq(addresses.userId, userId))
  },

  async findById(id: string, userId?: string) {
    const db = useDb()
    return db.query.addresses.findFirst({
      where: userId ? and(eq(addresses.id, id), eq(addresses.userId, userId)) : eq(addresses.id, id)
    })
  },

  async create(userId: string, input: AddressCreateInput) {
    const db = useDb()
    if (input.isDefault) {
      await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId))
    }
    const [row] = await db
      .insert(addresses)
      .values({
        id: createId(),
        userId,
        label: input.label,
        fullName: input.fullName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        city: input.city,
        state: input.state || null,
        postalCode: input.postalCode,
        country: input.country,
        isDefault: input.isDefault ?? false
      })
      .returning()
    if (!row) throw new Error('Failed to create address')
    return row
  },

  async update(id: string, userId: string, input: AddressUpdateInput) {
    const db = useDb()
    if (input.isDefault) {
      await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId))
    }
    const [row] = await db
      .update(addresses)
      .set({ ...input })
      .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
      .returning()
    return row
  },

  async remove(id: string, userId: string) {
    const db = useDb()
    const result = await db
      .delete(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
      .returning()
    return result.length > 0
  }
}
