/**
 * @description POST /api/wishlist/:id/move-to-cart — id is productId
 */
import { moveWishlistToCartHandler } from '../../../handlers/wishlist/wishlistHandlers'

export default defineEventHandler((event) => moveWishlistToCartHandler(event))
