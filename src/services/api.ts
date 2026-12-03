export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api/v1'
export const AUTH_TOKEN_STORAGE_KEY = 'leve-o-mar:auth-token'

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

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

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
  skipAuth?: boolean
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, skipAuth = false } = options
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`

  const requestHeaders: Record<string, string> = { ...headers }
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (!isFormData && body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  if (!skipAuth) {
    const token = readStoredToken()
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`
    }
  }

  const response = await fetch(url, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body)
  })

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const parsed: unknown = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '')

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('leveomar:unauthorized'))
    }
    const errObj = (parsed && typeof parsed === 'object' ? parsed : {}) as {
      message?: string
      fieldErrors?: Record<string, string>
    }
    const message = errObj.message || `Erro na requisição (${response.status})`
    throw new ApiError(message, response.status, errObj.fieldErrors || {})
  }

  return parsed as T
}
