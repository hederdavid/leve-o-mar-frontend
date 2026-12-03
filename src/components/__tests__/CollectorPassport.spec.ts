import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CollectorPassport from '../account/CollectorPassport.vue'
import { mockOrders } from '@/mocks/orders'
import { mockProducts } from '@/mocks/products'
import { productService } from '@/services/productService'
import type { User } from '@/types/auth'

const testUser: User = {
  id: 'user-demo-123',
  name: 'Marina Costa Navegante',
  email: 'marina.navegante@exemplo.com.br',
  createdAt: '2025-01-10T00:00:00Z',
  collectorTier: 'Navegador da Costa',
  beachesCount: 2,
  badges: [],
  addresses: []
}

describe('CollectorPassport.vue', () => {
  beforeEach(() => {
    vi.spyOn(productService, 'getAll').mockResolvedValue({
      products: mockProducts,
      total: mockProducts.length
    })
  })

  it('renderiza o passaporte náutico e a contagem de praias catalogadas', async () => {
    const wrapper = mount(CollectorPassport, {
      props: {
        user: testUser,
        orders: mockOrders
      },
      global: {
        stubs: {
          RouterLink: true
        }
      }
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Passaporte de Navegação do Litoral')
    expect(wrapper.text()).toContain('Progresso da Costa')
    expect(wrapper.text()).toContain('Maragogi')
  })
})
