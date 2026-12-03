import type {
  AdminBeachPayload,
  AdminProductPayload,
  AdminUserSummary,
  DashboardSummary,
  NewsletterSubscriber
} from '@/types/admin'
import type { Beach } from '@/types/beach'
import type { AdminCouponPayload, Coupon } from '@/types/coupon'
import type { Order, OrderStatus } from '@/types/order'
import type { Product } from '@/types/product'
import type { Review } from '@/types/review'
import { apiRequest } from './api'

export const adminService = {
  async getDashboard(): Promise<DashboardSummary> {
    return apiRequest<DashboardSummary>('/admin/dashboard')
  },

  async uploadImage(file: File): Promise<{ url: string; filename: string }> {
    const form = new FormData()
    form.append('file', file)
    return apiRequest<{ url: string; filename: string }>('/admin/uploads', {
      method: 'POST',
      body: form
    })
  },

  async listProducts(): Promise<Product[]> {
    return apiRequest<Product[]>('/admin/products')
  },

  async createProduct(payload: AdminProductPayload): Promise<Product> {
    return apiRequest<Product>('/admin/products', {
      method: 'POST',
      body: payload
    })
  },

  async updateProduct(id: string, payload: AdminProductPayload): Promise<Product> {
    return apiRequest<Product>(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload
    })
  },

  async updateStock(id: string, stock: number): Promise<Product> {
    return apiRequest<Product>(`/admin/products/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      body: { stock }
    })
  },

  async deactivateProduct(id: string): Promise<void> {
    return apiRequest<void>(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
  },

  async listBeaches(): Promise<Beach[]> {
    return apiRequest<Beach[]>('/admin/beaches')
  },

  async createBeach(payload: AdminBeachPayload): Promise<Beach> {
    return apiRequest<Beach>('/admin/beaches', {
      method: 'POST',
      body: payload
    })
  },

  async updateBeach(id: string, payload: AdminBeachPayload): Promise<Beach> {
    return apiRequest<Beach>(`/admin/beaches/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload
    })
  },

  async listOrders(): Promise<Order[]> {
    return apiRequest<Order[]>('/admin/orders')
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    return apiRequest<Order>(`/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status }
    })
  },

  async advanceTracking(id: string, location?: string, customDescription?: string): Promise<Order> {
    return apiRequest<Order>(`/admin/orders/${encodeURIComponent(id)}/tracking/advance`, {
      method: 'POST',
      body: { location, customDescription }
    })
  },

  async listCoupons(): Promise<Coupon[]> {
    return apiRequest<Coupon[]>('/admin/coupons')
  },

  async createCoupon(payload: AdminCouponPayload): Promise<Coupon> {
    return apiRequest<Coupon>('/admin/coupons', {
      method: 'POST',
      body: payload
    })
  },

  async updateCoupon(id: string, payload: AdminCouponPayload): Promise<Coupon> {
    return apiRequest<Coupon>(`/admin/coupons/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload
    })
  },

  async deleteCoupon(id: string): Promise<void> {
    return apiRequest<void>(`/admin/coupons/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
  },

  async listReviews(): Promise<Review[]> {
    return apiRequest<Review[]>('/admin/reviews')
  },

  async deleteReview(id: string): Promise<void> {
    return apiRequest<void>(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
  },

  async listUsers(): Promise<AdminUserSummary[]> {
    return apiRequest<AdminUserSummary[]>('/admin/users')
  },

  async listNewsletter(): Promise<NewsletterSubscriber[]> {
    return apiRequest<NewsletterSubscriber[]>('/admin/newsletter')
  }
}
