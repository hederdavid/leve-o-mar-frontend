import type { AuthResponse, User } from '@/types/auth'
import { apiRequest } from './api'

export interface RegisterPayload {
  name: string
  email: string
  password: string
  phone?: string
  cpf?: string
}

export interface UpdateProfilePayload {
  name: string
  phone?: string
  cpf?: string
  avatarUrl?: string
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true
    })
  },

  async loginAsDemo(): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: {
        email: 'marina.navegante@exemplo.com.br',
        password: 'Marina@123'
      },
      skipAuth: true
    })
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuth: true
    })
  },

  async getMe(): Promise<User> {
    return apiRequest<User>('/auth/me')
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    return apiRequest<User>('/users/me', {
      method: 'PUT',
      body: payload
    })
  }
}
