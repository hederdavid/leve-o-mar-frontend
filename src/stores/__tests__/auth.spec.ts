import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '../auth'
import { AUTH_TOKEN_STORAGE_KEY } from '@/services/api'
import type { User } from '@/types/auth'

const AUTH_USER_STORAGE_KEY = 'leve-o-mar:auth-user'

const sampleUser: User = {
  id: 'user-e2e-1',
  name: 'Marina Navegante',
  email: 'marina@leveomar.com.br',
  role: 'CUSTOMER',
  createdAt: '2026-12-02T20:00:00Z',
  collectorTier: 'Explorador da Areia',
  beachesCount: 0,
  badges: [],
  addresses: []
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  })
}

describe('useAuthStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('persists token synchronously on register before fetching orders and wishlist', async () => {
    const authHeadersObserved: Array<{ url: string; auth: string | null }> = []

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input)
      const headers = new Headers(init?.headers)

      if (url.endsWith('/auth/register')) {
        return jsonResponse({ token: 'jwt-register-token', user: sampleUser }, 201)
      }
      if (url.endsWith('/orders/me') || url.endsWith('/wishlist')) {
        authHeadersObserved.push({ url, auth: headers.get('Authorization') })
        return jsonResponse([], 200)
      }
      return jsonResponse({}, 404)
    })

    const authStore = useAuthStore()
    await authStore.register({
      name: sampleUser.name,
      email: sampleUser.email,
      password: 'Password123!'
    })

    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe('jwt-register-token')
    expect(JSON.parse(window.localStorage.getItem(AUTH_USER_STORAGE_KEY) || 'null')).toEqual(sampleUser)
    expect(authStore.isAuthenticated).toBe(true)
    expect(authHeadersObserved).toHaveLength(2)
    expect(authHeadersObserved.every((entry) => entry.auth === 'Bearer jwt-register-token')).toBe(true)
  })

  it('persists token synchronously on login and hydrates clean Pinia instance from localStorage', async () => {
    const authHeadersObserved: Array<{ url: string; auth: string | null }> = []

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input)
      const headers = new Headers(init?.headers)

      if (url.endsWith('/auth/login')) {
        return jsonResponse({ token: 'jwt-login-token', user: sampleUser }, 200)
      }
      if (url.endsWith('/orders/me') || url.endsWith('/wishlist')) {
        authHeadersObserved.push({ url, auth: headers.get('Authorization') })
        return jsonResponse([], 200)
      }
      return jsonResponse({}, 404)
    })

    const authStore = useAuthStore()
    await authStore.login(sampleUser.email, 'Password123!')

    expect(authHeadersObserved).toHaveLength(2)
    expect(authHeadersObserved.every((entry) => entry.auth === 'Bearer jwt-login-token')).toBe(true)

    setActivePinia(createPinia())
    const rehydratedStore = useAuthStore()
    expect(rehydratedStore.token).toBe('jwt-login-token')
    expect(rehydratedStore.user).toEqual(sampleUser)
    expect(rehydratedStore.isAuthenticated).toBe(true)

    rehydratedStore.logout()
    expect(rehydratedStore.token).toBeNull()
    expect(rehydratedStore.user).toBeNull()
    expect(rehydratedStore.isAuthenticated).toBe(false)
    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBeNull()
    expect(window.localStorage.getItem(AUTH_USER_STORAGE_KEY)).toBeNull()
  })
})
