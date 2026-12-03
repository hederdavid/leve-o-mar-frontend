import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { WishlistItem } from '@/types/wishlist'
import type { Product } from '@/types/product'
import { wishlistService } from '@/services/wishlistService'
import { useAuthStore } from './auth'
import { toast } from 'vue-sonner'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = useLocalStorage<WishlistItem[]>('leve-o-mar:wishlist-items', [])
  const isLoading = ref(false)

  const count = computed(() => items.value.length)

  function isInWishlist(productId: string): boolean {
    return items.value.some((item) => item.productId === productId)
  }

  async function fetchWishlist() {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) return
    isLoading.value = true
    try {
      items.value = await wishlistService.list()
    } catch {
      items.value = []
    } finally {
      isLoading.value = false
    }
  }

  async function toggleWishlist(product: Product) {
    const authStore = useAuthStore()
    const exists = isInWishlist(product.id)

    if (authStore.isAuthenticated) {
      if (exists) {
        items.value = await wishlistService.remove(product.id)
        toast.info(`"${product.name}" removida das praias desejadas.`)
      } else {
        items.value = await wishlistService.add(product.id)
        toast.success(`"${product.name}" salva nas suas praias desejadas!`)
      }
      return
    }

    if (exists) {
      items.value = items.value.filter((item) => item.productId !== product.id)
      toast.info(`"${product.name}" removida das praias desejadas.`)
    } else {
      items.value.push({
        productId: product.id,
        productSlug: product.slug,
        beachName: product.beachName,
        state: product.state,
        region: product.region,
        price: product.price,
        imageUrl: product.bottleImage || product.images?.primary || '',
        waterTone: product.waterType || 'Águas Cristalinas',
        addedAt: new Date().toISOString()
      })
      toast.success(`"${product.name}" salva nas suas praias desejadas!`)
    }
  }

  async function removeFromWishlist(productId: string) {
    const authStore = useAuthStore()
    if (authStore.isAuthenticated) {
      items.value = await wishlistService.remove(productId)
    } else {
      items.value = items.value.filter((item) => item.productId !== productId)
    }
    toast.info('Item removido da lista de desejos.')
  }

  function clearWishlist() {
    items.value = []
  }

  return {
    items,
    isLoading,
    count,
    isInWishlist,
    fetchWishlist,
    toggleWishlist,
    removeFromWishlist,
    clearWishlist
  }
})
