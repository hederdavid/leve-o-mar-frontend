import type { CouponValidationResponse } from '@/types/coupon'
import { apiRequest } from './api'

export const couponService = {
  async validate(code: string, subtotal: number): Promise<CouponValidationResponse> {
    return apiRequest<CouponValidationResponse>(
      `/coupons/validate?code=${encodeURIComponent(code.trim())}&subtotal=${subtotal.toFixed(2)}`,
      { skipAuth: true }
    )
  }
}
