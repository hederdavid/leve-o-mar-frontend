import type { Product, ProductFilterParams } from '@/types/product'
import { apiRequest } from './api'

export const productService = {
  async getAll(params?: ProductFilterParams): Promise<{ products: Product[]; total: number }> {
    const query = new URLSearchParams()

    if (params?.type) query.set('type', params.type)
    if (params?.region) query.set('region', params.region)
    if (params?.waterType) query.set('waterType', params.waterType)
    if (params?.isLimitedEdition !== undefined) query.set('isLimitedEdition', String(params.isLimitedEdition))
    if (params?.isBestSeller !== undefined) query.set('isBestSeller', String(params.isBestSeller))
    if (params?.minPrice !== undefined) query.set('minPrice', String(params.minPrice))
    if (params?.maxPrice !== undefined) query.set('maxPrice', String(params.maxPrice))
    if (params?.search) query.set('search', params.search.trim())
    if (params?.sortBy) query.set('sortBy', params.sortBy)
    if (params?.page !== undefined) query.set('page', String(params.page))
    if (params?.limit !== undefined) query.set('limit', String(params.limit))

    const qs = query.toString()
    return apiRequest<{ products: Product[]; total: number }>(`/products${qs ? `?${qs}` : ''}`, {
      skipAuth: true
    })
  },

  async getAccessories(): Promise<Product[]> {
    return apiRequest<Product[]>('/products/accessories', { skipAuth: true })
  },

  async getById(id: string): Promise<Product> {
    return apiRequest<Product>(`/products/${encodeURIComponent(id)}`, { skipAuth: true })
  },

  async getBySlug(slug: string): Promise<Product> {
    return apiRequest<Product>(`/products/slug/${encodeURIComponent(slug)}`, { skipAuth: true })
  },

  async getByBeachId(beachId: string): Promise<Product | null> {
    return apiRequest<Product | null>(`/products/beach/${encodeURIComponent(beachId)}`, { skipAuth: true })
  },

  async getBestSellers(): Promise<Product[]> {
    const res = await this.getAll({ isBestSeller: true })
    return res.products
  },

  async getLimitedEditions(): Promise<Product[]> {
    const res = await this.getAll({ isLimitedEdition: true })
    return res.products
  },

  async getRelated(currentProductId: string, limit = 3): Promise<Product[]> {
    return apiRequest<Product[]>(`/products/${encodeURIComponent(currentProductId)}/related?limit=${limit}`, {
      skipAuth: true
    })
  }
}
