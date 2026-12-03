import type { CartCustomization, ShippingOption } from '@/types/cart'
import type { CustomerAddress, CustomerInfo, Order, PaymentMethod } from '@/types/order'
import { apiRequest } from './api'

export interface ShippingAddressInfo {
  cep: string
  street: string
  neighborhood: string
  city: string
  state: string
}

export interface ShippingCalculationResult {
  address: ShippingAddressInfo
  options: ShippingOption[]
}

export interface CreateOrderItemPayload {
  productId: string
  quantity: number
  isBundleItem: boolean
  customization?: CartCustomization
}

export interface CreateOrderPayload {
  customer: CustomerInfo
  shippingAddress: CustomerAddress
  items: CreateOrderItemPayload[]
  shippingOptionId: string
  paymentMethod: PaymentMethod
  couponCode?: string
  paymentDetails?: {
    cardBrand?: string
    cardLast4?: string
    installments?: number
    authProtocol?: string
  }
}

export const orderService = {
  async lookupShippingAndAddress(cep: string): Promise<ShippingCalculationResult> {
    const cleanCep = cep.replace(/\D/g, '')
    if (cleanCep.length !== 8) {
      throw new Error('CEP inválido. Por favor, digite 8 números.')
    }
    return apiRequest<ShippingCalculationResult>(`/shipping/calculate?cep=${encodeURIComponent(cleanCep)}`, {
      skipAuth: true
    })
  },

  async calculateShipping(cep: string): Promise<ShippingOption[]> {
    const result = await this.lookupShippingAndAddress(cep)
    return result.options
  },

  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    return apiRequest<Order>('/orders', {
      method: 'POST',
      body: payload
    })
  },

  async getMyOrders(): Promise<Order[]> {
    return apiRequest<Order[]>('/orders/me')
  },

  async getById(id: string): Promise<Order> {
    return apiRequest<Order>(`/orders/${encodeURIComponent(id)}`)
  },

  async getByTracking(code: string): Promise<Order> {
    return apiRequest<Order>(`/tracking/${encodeURIComponent(code.trim())}`, { skipAuth: true })
  }
}
