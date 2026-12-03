import type { Product, ProductType } from './product'

export interface DashboardSummary {
  totalRevenue: number
  totalOrders: number
  totalCustomers: number
  totalProducts: number
  totalNewsletterSubscribers: number
  ordersByStatus: Record<string, number>
  lowStockProducts: Product[]
}

export interface AdminUserSummary {
  id: string
  name: string
  email: string
  phone?: string
  role: string
  createdAt: string
  ordersCount: number
}

export interface NewsletterSubscriber {
  id: string
  email: string
  subscribedAt: string
}

export interface AdminProductPayload {
  beachId: string
  productType: ProductType
  beachName: string
  city: string
  state: string
  uf: string
  region: string
  waterType: string
  categoryTag: string
  highlightTag: string
  lat: number
  lng: number
  name: string
  slug?: string
  tagline: string
  price: number
  originalPrice?: number | null
  volume: string
  glassFinish: string
  editionNumber: string
  totalBatchQuantity: number
  stock: number
  isLimitedEdition: boolean
  isBestSeller: boolean
  isNewRelease: boolean
  sensoryTop: string
  sensoryHeart: string
  sensoryBase: string
  sandOrigin: string
  sandColor: string
  sandGranulometry: string
  sandCollectionDate: string
  story: string
  bottleImage: string
  imgPrimary?: string
  imgSecondary?: string
  imgSensory?: string
  imgLabelCloseup?: string
  model3dUrl?: string
  heightCm: number
  diameterCm: number
  weightGrams: number
  active?: boolean
}

export interface AdminBeachPayload {
  name: string
  slug?: string
  city: string
  state: string
  uf: string
  region: string
  lat: number
  lng: number
  waterType: string
  headline: string
  description: string
  history: string
  curiosities: string[]
  coverImage: string
  galleryImages: string[]
  waterColor: string
  sandTexture: string
  aromaProfile: string[]
  temperatureAvg: string
  featured: boolean
  active?: boolean
}
