import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import BundleBuilderSection from '../home/BundleBuilderSection.vue'
import { productService } from '@/services/productService'
import { mockProducts } from '@/mocks/products'

describe('BundleBuilderSection.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.spyOn(productService, 'getAll').mockResolvedValue({
      products: mockProducts,
      total: mockProducts.length
    })
  })

  it('renderiza o título da seção e os benefícios do combo', async () => {
    const wrapper = mount(BundleBuilderSection, {
      global: {
        stubs: {
          teleport: true
        }
      }
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Monte seu Trio do Litoral')
    expect(wrapper.text()).toContain('15% de desconto automático')
    expect(wrapper.text()).toContain('Caixa Rústica Coletiva de Pinho')
  })

  it('exibe o resumo de preço com desconto de 15% para o combo', async () => {
    const wrapper = mount(BundleBuilderSection, {
      global: {
        stubs: {
          teleport: true
        }
      }
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Desconto de Colecionador (15% OFF)')
  })
})
