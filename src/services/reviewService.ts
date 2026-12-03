import type { Review, ReviewStats, NewReviewPayload } from '@/types/review'
import { apiRequest } from './api'

export const reviewService = {
  async getByProductId(productId: string, starFilter?: number | null): Promise<Review[]> {
    const qs = starFilter && starFilter >= 1 && starFilter <= 5 ? `?starFilter=${starFilter}` : ''
    return apiRequest<Review[]>(`/products/${encodeURIComponent(productId)}/reviews${qs}`, {
      skipAuth: true
    })
  },

  async getStatsByProductId(productId: string): Promise<ReviewStats> {
    return apiRequest<ReviewStats>(`/products/${encodeURIComponent(productId)}/reviews/stats`, {
      skipAuth: true
    })
  },

  async addReview(payload: NewReviewPayload): Promise<Review> {
    return apiRequest<Review>(`/products/${encodeURIComponent(payload.productId)}/reviews`, {
      method: 'POST',
      body: {
        author: payload.author,
        city: payload.city,
        uf: payload.uf,
        rating: payload.rating,
        title: payload.title,
        comment: payload.comment
      }
    })
  }
}
