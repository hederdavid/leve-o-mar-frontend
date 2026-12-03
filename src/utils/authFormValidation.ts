import { ApiError } from '@/services/api'

export interface AuthErrorState {
  message: string
  fieldErrors: Record<string, string>
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function extractAuthError(err: unknown, fallback: string): AuthErrorState {
  if (err instanceof ApiError) {
    return {
      message: err.message || fallback,
      fieldErrors: { ...err.fieldErrors }
    }
  }
  return {
    message: err instanceof Error && err.message ? err.message : fallback,
    fieldErrors: {}
  }
}

export function validateLoginFields(email: string, password: string): AuthErrorState | null {
  const fieldErrors: Record<string, string> = {}
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    fieldErrors.email = 'Informe seu e-mail.'
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    fieldErrors.email = 'Informe um e-mail válido.'
  }

  if (!password) {
    fieldErrors.password = 'Informe sua senha.'
  }

  if (Object.keys(fieldErrors).length === 0) return null

  const firstError = fieldErrors.email || fieldErrors.password || 'Preencha os campos obrigatórios.'
  return { message: firstError, fieldErrors }
}

export function validateRegisterFields(name: string, email: string, password: string): AuthErrorState | null {
  const fieldErrors: Record<string, string> = {}
  const trimmedName = name.trim()
  const trimmedEmail = email.trim()

  if (trimmedName.length < 2) {
    fieldErrors.name = 'Informe seu nome completo.'
  }

  if (!trimmedEmail) {
    fieldErrors.email = 'Informe seu e-mail.'
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    fieldErrors.email = 'Informe um e-mail válido.'
  }

  if (password.length < 6) {
    fieldErrors.password = 'A senha deve ter no mínimo 6 caracteres.'
  }

  if (Object.keys(fieldErrors).length === 0) return null

  const firstError =
    fieldErrors.name || fieldErrors.email || fieldErrors.password || 'Verifique os campos destacados.'
  return { message: firstError, fieldErrors }
}
