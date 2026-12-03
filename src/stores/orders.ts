import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Order } from '@/types/order'
import { orderService } from '@/services/orderService'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const isLoading = ref(false)

  const activeOrders = computed(() =>
    orders.value.filter((o) => o.status !== 'DELIVERED')
  )

  const completedOrders = computed(() =>
    orders.value.filter((o) => o.status === 'DELIVERED')
  )

  const allCertificates = computed(() =>
    orders.value.flatMap((o) => o.certificates || [])
  )

  const totalBottlesCount = computed(() =>
    orders.value.reduce((total, order) => {
      const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
      return total + itemsCount
    }, 0)
  )

  async function fetchMyOrders() {
    isLoading.value = true
    try {
      orders.value = await orderService.getMyOrders()
    } catch {
      orders.value = []
    } finally {
      isLoading.value = false
    }
  }

  function addOrder(order: Order) {
    if (!orders.value.some((o) => o.id === order.id)) {
      orders.value.unshift(order)
    }
  }

  function clearOrders() {
    orders.value = []
  }

  function getOrderById(id: string): Order | undefined {
    return orders.value.find((o) => o.id === id)
  }

  function getOrderByTracking(code: string): Order | undefined {
    const clean = code.trim().toUpperCase()
    return orders.value.find(
      (o) => o.trackingCode.toUpperCase() === clean || o.orderNumber.toUpperCase() === clean
    )
  }

  async function fetchByTracking(code: string): Promise<Order | null> {
    try {
      return await orderService.getByTracking(code)
    } catch {
      return null
    }
  }

  function getOrderByOrderNumber(orderNumber: string): Order | undefined {
    const clean = orderNumber.trim().toUpperCase()
    return orders.value.find((o) => o.orderNumber.toUpperCase() === clean)
  }

  return {
    orders,
    isLoading,
    activeOrders,
    completedOrders,
    allCertificates,
    totalBottlesCount,
    fetchMyOrders,
    addOrder,
    clearOrders,
    getOrderById,
    getOrderByTracking,
    fetchByTracking,
    getOrderByOrderNumber
  }
})
