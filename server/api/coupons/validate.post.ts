/**
 * @description POST /api/coupons/validate — preview coupon discount
 */
import { validateCouponHandler } from '../../handlers/coupons/couponHandlers'

export default defineEventHandler((event) => validateCouponHandler(event))
