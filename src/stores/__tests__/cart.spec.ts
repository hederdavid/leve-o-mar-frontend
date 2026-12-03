import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCartStore } from '../cart'
import type { ShippingOption } from '@/types/cart'

const SELECTED_SHIPPING_KEY = 'leve-o-mar:selected-shipping'

const sampleShipping: ShippingOption = {
  id: 'pac-seguro',
  name: 'Entrega Padrão Marítima (PAC Protegido)',
  carrier: 'Correios com Seguro Vidro',
  price: 29.9,
  estimatedDays: 7,
  isFragileProtected: true
}

describe('useCartStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setActivePinia(createPinia())
  })

  it('persists selectedShipping as JSON and rehydrates cleanly across Pinia instances', () => {
    const cartStore = useCartStore()
    cartStore.setShipping('40140-130', sampleShipping)

    const raw = window.localStorage.getItem(SELECTED_SHIPPING_KEY)
    expect(raw).toBe(JSON.stringify(sampleShipping))

    setActivePinia(createPinia())
    const rehydrated = useCartStore()
    expect(rehydrated.selectedShipping).toEqual(sampleShipping)
    expect(rehydrated.getEffectiveShippingPrice(rehydrated.selectedShipping)).toBe(29.9)
  })

  it('recovers gracefully when localStorage contains corrupted "[object Object]"', () => {
    window.localStorage.setItem(SELECTED_SHIPPING_KEY, '[object Object]')

    const cartStore = useCartStore()
    expect(cartStore.selectedShipping).toBeNull()
    expect(cartStore.isFreeShippingOption(cartStore.selectedShipping)).toBe(false)
    expect(cartStore.getEffectiveShippingPrice(cartStore.selectedShipping)).toBe(0)
  })
})
