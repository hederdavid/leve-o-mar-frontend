import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/services/api'

function createAuthRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/login', component: LoginView },
      { path: '/cadastro', component: RegisterView },
      { path: '/conta', component: { template: '<div />' } }
    ]
  })
}

const commonStubs = {
  NavbarHeader: { template: '<header />' },
  FooterNavigation: { template: '<footer />' }
}

describe('Auth forms inline error handling', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('LoginView shows red validation error on empty submit and clears it when typing', async () => {
    const router = createAuthRouter()
    await router.push('/login')
    await router.isReady()

    const wrapper = mount(LoginView, {
      global: { plugins: [router], stubs: commonStubs }
    })

    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('[role="alert"]').text()).toContain('Informe seu e-mail.')

    await wrapper.find('input[type="email"]').setValue('cliente@leveomar.com.br')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('LoginView renders backend ApiError message inside [role="alert"] on invalid credentials', async () => {
    const router = createAuthRouter()
    await router.push('/login')
    await router.isReady()

    const authStore = useAuthStore()
    vi.spyOn(authStore, 'login').mockRejectedValueOnce(new ApiError('E-mail ou senha inválidos.', 401))

    const wrapper = mount(LoginView, {
      global: { plugins: [router], stubs: commonStubs }
    })

    await wrapper.find('input[type="email"]').setValue('inexistente@leveomar.com.br')
    await wrapper.find('input[type="password"]').setValue('errada123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const alert = wrapper.find('[role="alert"]')
    expect(alert.exists()).toBe(true)
    expect(alert.text()).toContain('E-mail ou senha inválidos.')
  })

  it('RegisterView renders inline error for short password and backend conflict email', async () => {
    const router = createAuthRouter()
    await router.push('/cadastro')
    await router.isReady()

    const authStore = useAuthStore()
    vi.spyOn(authStore, 'register').mockRejectedValueOnce(
      new ApiError('Já existe uma conta cadastrada com este e-mail.', 409)
    )

    const wrapper = mount(RegisterView, {
      global: { plugins: [router], stubs: commonStubs }
    })

    await wrapper.find('input[placeholder="Seu nome completo"]').setValue('Marina Teste')
    await wrapper.find('input[type="email"]').setValue('admin@leveomar.com.br')
    await wrapper.find('input[type="password"]').setValue('123')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.find('[role="alert"]').text()).toContain('A senha deve ter no mínimo 6 caracteres.')

    await wrapper.find('input[type="password"]').setValue('Senha123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain(
      'Já existe uma conta cadastrada com este e-mail.'
    )
  })
})
