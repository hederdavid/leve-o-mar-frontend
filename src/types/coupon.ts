export interface CouponValidationResponse {
  code: string
  description: string
  discountPercent: number
  discountAmount: number
  valid: boolean
}

export interface Coupon {
  id: string
  code: string
  description: string
  discountPercent: number
  minOrderValue: number
  maxUses?: number | null
  usedCount: number
  expiresAt?: string | null
  active: boolean
}

export interface AdminCouponPayload {
  code: string
  description: string
  discountPercent: number
  minOrderValue?: number
  maxUses?: number | null
  expiresAt?: string | null
  active?: boolean
}
