import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { CartItem, CartCustomization, ShippingOption } from '@/types/cart'
import type { Product } from '@/types/product'
import { toast } from 'vue-sonner'
import { analytics } from '@/services/analytics'

export const FREE_SHIPPING_THRESHOLD = 79.9
export const PIX_DISCOUNT_PERCENT = 5

function getCustomizationKey(customization?: CartCustomization): string {
  if (!customization) return ''
  return JSON.stringify({
    glassType: customization.glassType || '',
    corkType: customization.corkType || '',
    waxSealColor: customization.waxSealColor || '',
    recipientName: customization.recipientName || '',
    giftMessage: customization.giftMessage || '',
    dedicationText: customization.dedicationText || '',
    fontStyle: customization.fontStyle || ''
  })
}

export const useCartStore = defineStore('cart', () => {
  const items = useLocalStorage<CartItem[]>('leve-o-mar:cart-items', [])
  const isDrawerOpen = ref(false)
  const lastAddedItem = ref<CartItem | null>(null)
  const shippingCep = useLocalStorage<string>('leve-o-mar:shipping-cep', '')
  const selectedShipping = useLocalStorage<ShippingOption | null>('leve-o-mar:selected-shipping', null, {
    flush: 'sync',
    serializer: {
      read(raw: string): ShippingOption | null {
        if (!raw || raw === 'null' || raw === 'undefined') return null
        try {
          const parsed = JSON.parse(raw) as unknown
          if (
            parsed &&
            typeof parsed === 'object' &&
            'id' in parsed &&
            typeof parsed.id === 'string' &&
            'price' in parsed &&
            typeof parsed.price === 'number'
          ) {
            return parsed as ShippingOption
          }
          return null
        } catch {
          return null
        }
      },
      write(val: ShippingOption | null): string {
        return val ? JSON.stringify(val) : ''
      }
    }
  })
  const couponCode = useLocalStorage<string>('leve-o-mar:coupon-code', '')

  const totalItemsCount = computed(() =>
    items.value.reduce((acc, item) => acc + item.quantity, 0)
  )

  const subtotal = computed(() =>
    items.value.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  )

  const hasFreeShipping = computed(() => subtotal.value >= FREE_SHIPPING_THRESHOLD)

  function isFreeShippingOption(option: ShippingOption | null): boolean {
    if (!option || typeof option.id !== 'string' || !hasFreeShipping.value) return false
    return option.id.toLowerCase().includes('pac')
  }

  function getEffectiveShippingPrice(option: ShippingOption | null): number {
    if (!option || typeof option.price !== 'number') return 0
    return isFreeShippingOption(option) ? 0 : option.price
  }

  function openDrawer() {
    isDrawerOpen.value = true
  }

  function closeDrawer() {
    isDrawerOpen.value = false
  }

  function toggleDrawer() {
    isDrawerOpen.value = !isDrawerOpen.value
  }

  function setShipping(cep: string, option: ShippingOption | null) {
    shippingCep.value = cep
    selectedShipping.value = option
  }

  function addItem(product: Product, customization?: CartCustomization, quantity = 1, isBundleItem = false) {
    const qtyToAdd = Math.max(1, Math.floor(quantity))
    const incomingKey = getCustomizationKey(customization)
    const existingIndex = items.value.findIndex(
      (item) =>
        item.product.id === product.id &&
        Boolean(item.isBundleItem) === isBundleItem &&
        getCustomizationKey(item.customization) === incomingKey
    )

    let targetItem: CartItem
    if (existingIndex > -1 && items.value[existingIndex]) {
      items.value[existingIndex]!.quantity += qtyToAdd
      targetItem = items.value[existingIndex]!
    } else {
      targetItem = {
        id: `cart-${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        product,
        quantity: qtyToAdd,
        isBundleItem,
        customization,
        addedAt: new Date().toISOString()
      }
      items.value.push(targetItem)
    }

    lastAddedItem.value = targetItem

    analytics.track('add_to_cart', {
      id: product.id,
      name: product.name,
      beach: product.beachName,
      price: product.price,
      quantity: qtyToAdd,
      hasCustomization: !!customization
    })

    toast.success(`"${product.name}" adicionada ao carrinho!`, {
      description: `${qtyToAdd}x · Destino ${product.beachName} · R$ ${(product.price * qtyToAdd).toFixed(2).replace('.', ',')}`
    })

    openDrawer()
  }

  function removeItem(cartItemId: string) {
    const item = items.value.find((i) => i.id === cartItemId)
    items.value = items.value.filter((i) => i.id !== cartItemId)
    if (lastAddedItem.value?.id === cartItemId) {
      lastAddedItem.value = items.value[0] || null
    }
    if (item) {
      analytics.track('remove_from_cart', {
        id: item.product.id,
        name: item.product.name
      })
      toast.info(`"${item.product.name}" removida do carrinho.`)
    }
  }

  function updateQuantity(cartItemId: string, delta: number) {
    const item = items.value.find((i) => i.id === cartItemId)
    if (!item) return

    const newQty = item.quantity + delta
    if (newQty <= 0) {
      removeItem(cartItemId)
    } else {
      item.quantity = newQty
    }
  }

  function clearCart() {
    items.value = []
    lastAddedItem.value = null
  }

  return {
    items,
    isDrawerOpen,
    lastAddedItem,
    shippingCep,
    selectedShipping,
    couponCode,
    totalItemsCount,
    subtotal,
    hasFreeShipping,
    isFreeShippingOption,
    getEffectiveShippingPrice,
    openDrawer,
    closeDrawer,
    toggleDrawer,
    setShipping,
    addItem,
    removeItem,
    updateQuantity,
    clearCart
  }
})
