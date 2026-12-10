/**
 * @description server/services/addressesService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { addressesRepository } from '../repositories/addressesRepository'
import type { AddressCreateInput, AddressUpdateInput } from '../validation/address'
import { notFound } from '../utils/errors'

export const addressesService = {
  async list(userId: string) {
    return addressesRepository.listByUser(userId)
  },

  async create(userId: string, input: AddressCreateInput) {
    return addressesRepository.create(userId, input)
  },

  async update(userId: string, id: string, input: AddressUpdateInput) {
    const updated = await addressesRepository.update(id, userId, input)
    if (!updated) throw notFound('Address not found')
    return updated
  },

  async remove(userId: string, id: string) {
    const ok = await addressesRepository.remove(id, userId)
    if (!ok) throw notFound('Address not found')
    return { success: true }
  }
}
