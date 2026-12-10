import { ok } from '../../utils/parse'
import { productsRepository } from '../../repositories/productsRepository'

/**
 * @description Public brand list for shop filters
 */
export default defineEventHandler(async () => {
  const brands = await productsRepository.listBrands()
  return ok(brands)
})
