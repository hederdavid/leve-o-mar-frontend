import type { Beach, BrazilianRegion } from '@/types/beach'
import { apiRequest } from './api'

export const beachService = {
  async getAll(): Promise<Beach[]> {
    return apiRequest<Beach[]>('/beaches', { skipAuth: true })
  },

  async getFeatured(): Promise<Beach[]> {
    return apiRequest<Beach[]>('/beaches/featured', { skipAuth: true })
  },

  async getById(id: string): Promise<Beach> {
    return apiRequest<Beach>(`/beaches/${encodeURIComponent(id)}`, { skipAuth: true })
  },

  async getBySlug(slug: string): Promise<Beach> {
    return apiRequest<Beach>(`/beaches/slug/${encodeURIComponent(slug)}`, { skipAuth: true })
  },

  async getByRegion(region: BrazilianRegion): Promise<Beach[]> {
    const all = await this.getAll()
    return all.filter((b) => b.region === region)
  },

  async search(query: string): Promise<Beach[]> {
    const all = await this.getAll()
    const q = query.trim().toLowerCase()
    if (!q) return all

    return all.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.state.toLowerCase().includes(q) ||
        b.uf.toLowerCase().includes(q) ||
        b.region.toLowerCase().includes(q)
    )
  }
}
