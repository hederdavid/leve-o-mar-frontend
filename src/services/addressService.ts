import type { SavedAddress } from '@/types/auth'
import { apiRequest } from './api'

export interface AddressPayload {
  label?: string
  isDefault: boolean
  cep: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
}

export const addressService = {
  async list(): Promise<SavedAddress[]> {
    return apiRequest<SavedAddress[]>('/users/me/addresses')
  },

  async create(payload: AddressPayload): Promise<SavedAddress> {
    return apiRequest<SavedAddress>('/users/me/addresses', {
      method: 'POST',
      body: payload
    })
  },

  async update(addressId: string, payload: AddressPayload): Promise<SavedAddress> {
    return apiRequest<SavedAddress>(`/users/me/addresses/${encodeURIComponent(addressId)}`, {
      method: 'PUT',
      body: payload
    })
  },

  async setDefault(addressId: string): Promise<SavedAddress[]> {
    return apiRequest<SavedAddress[]>(`/users/me/addresses/${encodeURIComponent(addressId)}/default`, {
      method: 'PATCH'
    })
  },

  async remove(addressId: string): Promise<void> {
    return apiRequest<void>(`/users/me/addresses/${encodeURIComponent(addressId)}`, {
      method: 'DELETE'
    })
  }
}
