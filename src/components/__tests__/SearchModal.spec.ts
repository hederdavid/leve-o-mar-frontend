import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import SearchModal from '../common/SearchModal.vue'
import { productService } from '@/services/productService'
import { mockProducts } from '@/mocks/products'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
      { path: '/colecao', name: 'catalog', component: { template: '<div>Catalog</div>' } },
      { path: '/produto/:slug', name: 'product-detail', component: { template: '<div>Product</div>' } }
    ]
  })
}

describe('SearchModal.vue', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
    localStorage.clear()
    vi.spyOn(productService, 'getBestSellers').mockResolvedValue(mockProducts.filter((p) => p.isBestSeller))
    vi.spyOn(productService, 'getAll').mockImplementation(async (params) => {
      const q = (params?.search || '').toLowerCase()
      const filtered = mockProducts.filter(
        (p) =>
          p.beachName.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q)
      )
      return { products: filtered, total: filtered.length }
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renderiza elemento semântico <search> e filtra resultados com initialQuery (Tela 03)', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(SearchModal, {
      props: {
        isOpen: true,
        initialQuery: 'Noronha'
      },
      global: {
        plugins: [router],
        stubs: {
          teleport: true
        }
      }
    })

    await vi.advanceTimersByTimeAsync(250)
    await flushPromises()

    expect(wrapper.find('search').exists()).toBe(true)
    const input = wrapper.find('input[type="search"]')
    expect(input.exists()).toBe(true)
    expect((input.element as HTMLInputElement).value).toBe('Noronha')
    expect(wrapper.text()).toContain('Fernando de Noronha')
  })

  it('exibe estado vazio amigável quando nenhum destino corresponde à busca', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(SearchModal, {
      props: {
        isOpen: true,
        initialQuery: 'AtlantidaInexistente999'
      },
      global: {
        plugins: [router],
        stubs: {
          teleport: true
        }
      }
    })

    await vi.advanceTimersByTimeAsync(250)
    await flushPromises()

    expect(wrapper.text()).toContain('AtlantidaInexistente999')
  })
})
