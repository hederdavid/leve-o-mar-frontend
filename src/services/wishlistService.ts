import type { WishlistItem } from '@/types/wishlist'
import { apiRequest } from './api'

export const wishlistService = {
  async list(): Promise<WishlistItem[]> {
    return apiRequest<WishlistItem[]>('/wishlist')
  },

  async add(productId: string): Promise<WishlistItem[]> {
    return apiRequest<WishlistItem[]>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'POST'
    })
  },

  async remove(productId: string): Promise<WishlistItem[]> {
    return apiRequest<WishlistItem[]>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'DELETE'
    })
  }
}
