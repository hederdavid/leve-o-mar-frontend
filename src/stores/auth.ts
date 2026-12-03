import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { User } from '@/types/auth'
import { AUTH_TOKEN_STORAGE_KEY, ApiError } from '@/services/api'
import { authService, type RegisterPayload, type UpdateProfilePayload } from '@/services/authService'
import { useOrdersStore } from './orders'
import { useWishlistStore } from './wishlist'
import { toast } from 'vue-sonner'

const AUTH_USER_STORAGE_KEY = 'leve-o-mar:auth-user'

function readStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
    if (!raw || raw === 'null' || raw === 'undefined') return null
    return raw.startsWith('"') ? (JSON.parse(raw) as string | null) : raw
  } catch {
    return null
  }
}

function readStoredUser(): User | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_USER_STORAGE_KEY)
    if (!raw || raw === 'null' || raw === 'undefined') return null
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object' && 'name' in parsed && 'email' in parsed) {
      return parsed as User
    }
    return null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(readStoredUser())
  const token = ref<string | null>(readStoredToken())
  const isHydrating = ref(false)

  function writeUser(newUser: User | null) {
    user.value = newUser
    if (typeof window === 'undefined') return
    if (newUser) {
      window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(newUser))
    } else {
      window.localStorage.removeItem(AUTH_USER_STORAGE_KEY)
    }
  }

  function writeSession(newToken: string, newUser: User) {
    token.value = newToken
    user.value = newUser
    if (typeof window === 'undefined') return
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, newToken)
    window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(newUser))
  }

  function clearStoredSession() {
    user.value = null
    token.value = null
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    window.localStorage.removeItem(AUTH_USER_STORAGE_KEY)
  }

  const isAuthenticated = computed(() => {
    return !!user.value && typeof user.value?.name === 'string' && user.value.name.length > 0 && !!token.value
  })

  const isAdmin = computed(() => isAuthenticated.value && user.value?.role === 'ADMIN')

  const userFirstName = computed(() => {
    if (!user.value?.name) return 'Colecionador'
    return user.value.name.trim().split(' ')[0] || 'Colecionador'
  })

  async function syncUserData() {
    const ordersStore = useOrdersStore()
    const wishlistStore = useWishlistStore()
    await Promise.all([ordersStore.fetchMyOrders(), wishlistStore.fetchWishlist()])
  }

  async function login(email: string, password: string) {
    try {
      const res = await authService.login(email, password)
      writeSession(res.token, res.user)
      await syncUserData()
      toast.success(`Bem-vindo a bordo, ${res.user.name}!`)
      return res.user
    } catch (err: unknown) {
      if (err instanceof ApiError) throw err
      const msg = err instanceof Error ? err.message : 'Falha ao autenticar. Verifique seus dados.'
      throw new Error(msg)
    }
  }

  async function loginAsDemo() {
    try {
      const res = await authService.loginAsDemo()
      writeSession(res.token, res.user)
      await syncUserData()
      toast.success(`Sessão iniciada como ${res.user.name}`)
      return res.user
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Não foi possível entrar no modo de demonstração.'
      toast.error(msg)
      throw new Error(msg)
    }
  }

  async function register(payload: RegisterPayload) {
    try {
      const res = await authService.register(payload)
      writeSession(res.token, res.user)
      await syncUserData()
      toast.success(`Conta criada com sucesso! Bem-vindo, ${res.user.name}.`)
      return res.user
    } catch (err: unknown) {
      if (err instanceof ApiError) throw err
      const msg = err instanceof Error ? err.message : 'Não foi possível criar sua conta.'
      throw new Error(msg)
    }
  }

  async function refreshProfile() {
    if (!token.value) return null
    const fresh = await authService.getMe()
    writeUser(fresh)
    return fresh
  }

  async function hydrateSession() {
    if (!token.value || isHydrating.value) return
    isHydrating.value = true
    try {
      const fresh = await authService.getMe()
      writeUser(fresh)
      await syncUserData()
    } catch {
      clearSession(false)
    } finally {
      isHydrating.value = false
    }
  }

  function clearSession(notify = true) {
    clearStoredSession()
    useOrdersStore().clearOrders()
    useWishlistStore().clearWishlist()
    if (notify) {
      toast.info('Sessão encerrada com segurança.')
    }
  }

  function logout() {
    clearSession(true)
  }

  async function updateProfile(data: UpdateProfilePayload) {
    const updated = await authService.updateProfile(data)
    writeUser(updated)
    toast.success('Perfil atualizado com sucesso.')
    return updated
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('leveomar:unauthorized', () => {
      if (token.value) {
        clearSession(false)
      }
    })
  }

  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    isHydrating,
    userFirstName,
    login,
    loginAsDemo,
    register,
    refreshProfile,
    hydrateSession,
    logout,
    updateProfile
  }
})
