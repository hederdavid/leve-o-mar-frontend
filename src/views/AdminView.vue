<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import NavbarHeader from '@/components/layout/NavbarHeader.vue'
import FooterNavigation from '@/components/layout/FooterNavigation.vue'
import { adminService } from '@/services/adminService'
import type {
  AdminBeachPayload,
  AdminProductPayload,
  AdminUserSummary,
  DashboardSummary,
  NewsletterSubscriber
} from '@/types/admin'
import type { Beach, BrazilianRegion, WaterType } from '@/types/beach'
import type { Coupon } from '@/types/coupon'
import type { Order, OrderStatus } from '@/types/order'
import type { GlassFinish, Product, ProductType } from '@/types/product'
import { toast } from 'vue-sonner'
import {
  LayoutDashboard,
  Package,
  MapPin,
  ShoppingBag,
  Tag,
  Mail,
  Users,
  Plus,
  Edit3,
  Trash2,
  ArrowRight,
  Upload,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  X
} from 'lucide-vue-next'

type AdminTab = 'dashboard' | 'produtos' | 'praias' | 'pedidos' | 'cupons' | 'clientes'

const activeTab = ref<AdminTab>('dashboard')
const isLoading = ref(true)

const dashboard = ref<DashboardSummary | null>(null)
const products = ref<Product[]>([])
const beaches = ref<Beach[]>([])
const orders = ref<Order[]>([])
const coupons = ref<Coupon[]>([])
const users = ref<AdminUserSummary[]>([])
const newsletter = ref<NewsletterSubscriber[]>([])

const productSearch = ref('')
const stockDrafts = ref<Record<string, number>>({})
const orderStatusFilter = ref<'ALL' | OrderStatus>('ALL')
const selectedOrderDetails = ref<Order | null>(null)

const isProductModalOpen = ref(false)
const editingProductId = ref<string | null>(null)
const isSavingProduct = ref(false)
const isUploadingImage = ref(false)

const productForm = ref<AdminProductPayload>({
  beachId: 'maragogi-al',
  productType: 'BOTTLE',
  beachName: '',
  city: '',
  state: '',
  uf: '',
  region: 'Nordeste',
  waterType: 'Piscinas Naturais',
  categoryTag: 'EDIÇÃO COSTEIRA',
  highlightTag: '✦ Curadoria Oficial',
  lat: -9.0122,
  lng: -35.2225,
  name: '',
  slug: '',
  tagline: '',
  price: 89.9,
  originalPrice: 109.9,
  volume: '500ml',
  glassFinish: 'Vidro Cristalino Lapidado',
  editionNumber: '09/2026',
  totalBatchQuantity: 200,
  stock: 20,
  isLimitedEdition: false,
  isBestSeller: false,
  isNewRelease: true,
  sensoryTop: 'Brisa marinha suave',
  sensoryHeart: 'Salitre cristalino',
  sensoryBase: 'Areia dourada',
  sandOrigin: 'Costa Brasileira',
  sandColor: 'Areia clara natural',
  sandGranulometry: 'Fina aveludada',
  sandCollectionDate: '2026',
  story: '',
  bottleImage: '/images/products/maragogi.jpg',
  heightCm: 24.5,
  diameterCm: 7.8,
  weightGrams: 600,
  active: true
})

const isBeachModalOpen = ref(false)
const editingBeachId = ref<string | null>(null)
const isSavingBeach = ref(false)

const beachForm = ref<AdminBeachPayload>({
  name: '',
  slug: '',
  city: '',
  state: '',
  uf: '',
  region: 'Nordeste',
  lat: -12.97,
  lng: -38.51,
  waterType: 'Mar Calmo & Cristalino',
  headline: '',
  description: '',
  history: '',
  curiosities: ['Área preservada de águas cristalinas.'],
  coverImage: '/images/products/maragogi.jpg',
  galleryImages: ['/images/products/maragogi.jpg'],
  waterColor: 'Turquesa Translúcido',
  sandTexture: 'Areia branca fina',
  aromaProfile: ['Brisa do mar', 'Salitre puro'],
  temperatureAvg: '27°C',
  featured: true,
  active: true
})

const newCouponCode = ref('')
const newCouponDescription = ref('')
const newCouponPercent = ref(10)
const newCouponMinOrder = ref(0)

const regions: BrazilianRegion[] = ['Nordeste', 'Sudeste', 'Sul', 'Norte', 'Centro-Oeste']
const waterTypes: WaterType[] = [
  'Piscinas Naturais',
  'Mar Calmo & Cristalino',
  'Ondas Selvagens',
  'Águas Doces de Rio'
]
const glassFinishes: GlassFinish[] = [
  'Vidro Cristalino Lapidado',
  'Vidro Fosco Sea Glass',
  'Vidro Âmbar Costeiro'
]

const filteredProducts = computed(() => {
  const q = productSearch.value.trim().toLowerCase()
  if (!q) return products.value
  return products.value.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.beachName.toLowerCase().includes(q) ||
      p.uf.toLowerCase().includes(q)
  )
})

const filteredOrders = computed(() => {
  if (orderStatusFilter.value === 'ALL') return orders.value
  return orders.value.filter((o) => o.status === orderStatusFilter.value)
})

function formatCurrency(val: number): string {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'DELIVERED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200'
    case 'SHIPPED':
      return 'bg-[#05BFDB]/15 text-[#0A2B42] border-[#05BFDB]/40'
    case 'PREPARING_BOTTLE':
    case 'PAID':
      return 'bg-[#F7F4EE] text-[#0B3C5D] border-[#D6CFC0]'
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200'
  }
}

async function loadAllData() {
  isLoading.value = true
  try {
    const [dash, prods, beachList, orderList, couponList, userList, newsList] = await Promise.all([
      adminService.getDashboard(),
      adminService.listProducts(),
      adminService.listBeaches(),
      adminService.listOrders(),
      adminService.listCoupons(),
      adminService.listUsers(),
      adminService.listNewsletter()
    ])
    dashboard.value = dash
    products.value = prods
    beaches.value = beachList
    orders.value = orderList
    coupons.value = couponList
    users.value = userList
    newsletter.value = newsList

    const drafts: Record<string, number> = {}
    prods.forEach((p) => {
      drafts[p.id] = p.stock
    })
    stockDrafts.value = drafts
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao carregar dados do painel administrativo.')
  } finally {
    isLoading.value = false
  }
}

async function handleSaveStock(product: Product) {
  const newStock = stockDrafts.value[product.id] ?? product.stock
  try {
    const updated = await adminService.updateStock(product.id, newStock)
    const idx = products.value.findIndex((p) => p.id === product.id)
    if (idx !== -1) products.value[idx] = updated
    dashboard.value = await adminService.getDashboard()
    toast.success(`Estoque de "${product.name}" atualizado para ${updated.stock}.`)
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao atualizar estoque.')
  }
}

function openCreateProductModal() {
  editingProductId.value = null
  const defaultBeach = beaches.value.find((b) => b.active) || beaches.value[0]
  productForm.value = {
    beachId: defaultBeach?.id || 'maragogi-al',
    productType: 'BOTTLE',
    beachName: defaultBeach?.name || '',
    city: defaultBeach?.city || '',
    state: defaultBeach?.state || '',
    uf: defaultBeach?.uf || '',
    region: defaultBeach?.region || 'Nordeste',
    waterType: defaultBeach?.waterType || 'Piscinas Naturais',
    categoryTag: 'EDIÇÃO COSTEIRA',
    highlightTag: '✦ Curadoria Oficial',
    lat: defaultBeach?.coordinates.lat ?? -9.0122,
    lng: defaultBeach?.coordinates.lng ?? -35.2225,
    name: '',
    slug: '',
    tagline: '',
    price: 89.9,
    originalPrice: 109.9,
    volume: '500ml',
    glassFinish: 'Vidro Cristalino Lapidado',
    editionNumber: '09/2026',
    totalBatchQuantity: 200,
    stock: 20,
    isLimitedEdition: false,
    isBestSeller: false,
    isNewRelease: true,
    sensoryTop: 'Brisa marinha suave',
    sensoryHeart: 'Salitre cristalino',
    sensoryBase: 'Areia dourada',
    sandOrigin: defaultBeach?.city || 'Costa Brasileira',
    sandColor: 'Areia clara natural',
    sandGranulometry: 'Fina aveludada',
    sandCollectionDate: '2026',
    story: '',
    bottleImage: '/images/products/maragogi.jpg',
    heightCm: 24.5,
    diameterCm: 7.8,
    weightGrams: 600,
    active: true
  }
  isProductModalOpen.value = true
}

function openEditProductModal(p: Product) {
  editingProductId.value = p.id
  productForm.value = {
    beachId: p.beachId,
    productType: (p.productType || 'BOTTLE') as ProductType,
    beachName: p.beachName,
    city: p.city,
    state: p.state,
    uf: p.uf,
    region: p.region,
    waterType: p.waterType,
    categoryTag: p.categoryTag,
    highlightTag: p.highlightTag,
    lat: p.coordinates.lat,
    lng: p.coordinates.lng,
    name: p.name,
    slug: p.slug,
    tagline: p.tagline,
    price: p.price,
    originalPrice: p.originalPrice ?? null,
    volume: p.volume,
    glassFinish: p.glassFinish,
    editionNumber: p.editionNumber,
    totalBatchQuantity: p.totalBatchQuantity,
    stock: p.stock,
    isLimitedEdition: p.isLimitedEdition,
    isBestSeller: p.isBestSeller,
    isNewRelease: p.isNewRelease,
    sensoryTop: p.sensoryNotes.top,
    sensoryHeart: p.sensoryNotes.heart,
    sensoryBase: p.sensoryNotes.base,
    sandOrigin: p.sandDetails.origin,
    sandColor: p.sandDetails.color,
    sandGranulometry: p.sandDetails.granulometry,
    sandCollectionDate: p.sandDetails.collectionDate,
    story: p.story,
    bottleImage: p.bottleImage,
    imgPrimary: p.images.primary,
    imgSecondary: p.images.secondary,
    imgSensory: p.images.sensory,
    imgLabelCloseup: p.images.labelCloseup,
    model3dUrl: p.model3dUrl,
    heightCm: p.dimensions.heightCm,
    diameterCm: p.dimensions.diameterCm,
    weightGrams: p.dimensions.weightGrams,
    active: p.active ?? true
  }
  isProductModalOpen.value = true
}

function syncProductLocationFromBeach() {
  const b = beaches.value.find((item) => item.id === productForm.value.beachId)
  if (!b) return
  productForm.value.beachName = b.name
  productForm.value.city = b.city
  productForm.value.state = b.state
  productForm.value.uf = b.uf
  productForm.value.region = b.region
  productForm.value.waterType = b.waterType
  productForm.value.lat = b.coordinates.lat
  productForm.value.lng = b.coordinates.lng
}

async function handleImageUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  isUploadingImage.value = true
  try {
    const res = await adminService.uploadImage(file)
    productForm.value.bottleImage = res.url
    toast.success('Imagem enviada com sucesso!')
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao enviar imagem.')
  } finally {
    isUploadingImage.value = false
  }
}

async function handleSaveProduct() {
  isSavingProduct.value = true
  try {
    if (editingProductId.value) {
      await adminService.updateProduct(editingProductId.value, productForm.value)
      toast.success('Produto atualizado com sucesso!')
    } else {
      await adminService.createProduct(productForm.value)
      toast.success('Produto cadastrado no catálogo!')
    }
    isProductModalOpen.value = false
    await loadAllData()
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao salvar produto.')
  } finally {
    isSavingProduct.value = false
  }
}

async function handleDeactivateProduct(product: Product) {
  try {
    await adminService.deactivateProduct(product.id)
    toast.info(`Produto "${product.name}" desativado.`)
    await loadAllData()
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao desativar produto.')
  }
}

function openCreateBeachModal() {
  editingBeachId.value = null
  beachForm.value = {
    name: '',
    slug: '',
    city: '',
    state: '',
    uf: '',
    region: 'Nordeste',
    lat: -12.97,
    lng: -38.51,
    waterType: 'Mar Calmo & Cristalino',
    headline: '',
    description: '',
    history: '',
    curiosities: ['Águas cristalinas preservadas.'],
    coverImage: '/images/products/maragogi.jpg',
    galleryImages: ['/images/products/maragogi.jpg'],
    waterColor: 'Turquesa Translúcido',
    sandTexture: 'Areia branca fina',
    aromaProfile: ['Brisa do mar', 'Salitre puro'],
    temperatureAvg: '27°C',
    featured: true,
    active: true
  }
  isBeachModalOpen.value = true
}

function openEditBeachModal(b: Beach) {
  editingBeachId.value = b.id
  beachForm.value = {
    name: b.name,
    slug: b.slug,
    city: b.city,
    state: b.state,
    uf: b.uf,
    region: b.region,
    lat: b.coordinates.lat,
    lng: b.coordinates.lng,
    waterType: b.waterType,
    headline: b.headline,
    description: b.description,
    history: b.history,
    curiosities: b.curiosities,
    coverImage: b.coverImage,
    galleryImages: b.galleryImages,
    waterColor: b.sensory.waterColor,
    sandTexture: b.sensory.sandTexture,
    aromaProfile: b.sensory.aromaProfile,
    temperatureAvg: b.sensory.temperatureAvg,
    featured: b.featured,
    active: true
  }
  isBeachModalOpen.value = true
}

async function handleSaveBeach() {
  isSavingBeach.value = true
  try {
    if (editingBeachId.value) {
      await adminService.updateBeach(editingBeachId.value, beachForm.value)
      toast.success('Praia atualizada!')
    } else {
      await adminService.createBeach(beachForm.value)
      toast.success('Praia cadastrada no mapa!')
    }
    isBeachModalOpen.value = false
    await loadAllData()
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao salvar praia.')
  } finally {
    isSavingBeach.value = false
  }
}

async function handleAdvanceTracking(order: Order) {
  try {
    const updated = await adminService.advanceTracking(order.id)
    const idx = orders.value.findIndex((o) => o.id === order.id)
    if (idx !== -1) orders.value[idx] = updated
    if (selectedOrderDetails.value?.id === order.id) {
      selectedOrderDetails.value = updated
    }
    dashboard.value = await adminService.getDashboard()
    toast.success(`Pedido ${updated.orderNumber} avançado para ${updated.status}!`)
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Não foi possível avançar o rastreamento.')
  }
}

async function handleCreateCoupon() {
  if (!newCouponCode.value.trim()) {
    toast.error('Informe o código do cupom.')
    return
  }
  try {
    await adminService.createCoupon({
      code: newCouponCode.value.trim().toUpperCase(),
      description: newCouponDescription.value.trim() || 'Cupom promocional Leve o Mar',
      discountPercent: newCouponPercent.value,
      minOrderValue: newCouponMinOrder.value,
      active: true
    })
    newCouponCode.value = ''
    newCouponDescription.value = ''
    newCouponPercent.value = 10
    newCouponMinOrder.value = 0
    coupons.value = await adminService.listCoupons()
    toast.success('Cupom criado!')
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao criar cupom.')
  }
}

async function handleToggleCoupon(coupon: Coupon) {
  try {
    await adminService.updateCoupon(coupon.id, {
      code: coupon.code,
      description: coupon.description,
      discountPercent: coupon.discountPercent,
      minOrderValue: coupon.minOrderValue,
      maxUses: coupon.maxUses,
      expiresAt: coupon.expiresAt,
      active: !coupon.active
    })
    coupons.value = await adminService.listCoupons()
    toast.success(`Cupom ${coupon.code} ${!coupon.active ? 'ativado' : 'desativado'}.`)
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao atualizar cupom.')
  }
}

async function handleDeleteCoupon(id: string) {
  try {
    await adminService.deleteCoupon(id)
    coupons.value = await adminService.listCoupons()
    toast.info('Cupom removido.')
  } catch (err: unknown) {
    toast.error(err instanceof Error ? err.message : 'Erro ao excluir cupom.')
  }
}

onMounted(() => {
  loadAllData()
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#F7F4EE] text-[#0A2B42]">
    <NavbarHeader />

    <main id="main-content" class="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E1D6] pb-5">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E86A58] block">
            Curadoria & Operação Costeira
          </span>
          <h1 class="font-serif-editorial text-2xl sm:text-3xl font-extrabold text-[#0A2B42]">
            Painel Administrativo Leve o Mar
          </h1>
        </div>

        <button
          type="button"
          class="px-4 py-2.5 rounded-xl bg-white border border-[#D6CFC0] hover:bg-[#EBE7DE] text-xs font-bold text-[#0A2B42] inline-flex items-center gap-2 cursor-pointer"
          @click="loadAllData"
        >
          <RefreshCw :size="14" :class="isLoading ? 'animate-spin' : ''" />
          <span>Atualizar Dados</span>
        </button>
      </div>

      <nav class="flex flex-wrap gap-2">
        <button
          v-for="tab in [
            { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
            { id: 'produtos', label: 'Produtos & Estoque', icon: Package },
            { id: 'praias', label: 'Praias & Mapa', icon: MapPin },
            { id: 'pedidos', label: 'Pedidos & Rastreio', icon: ShoppingBag },
            { id: 'cupons', label: 'Cupons & Newsletter', icon: Tag },
            { id: 'clientes', label: 'Clientes', icon: Users }
          ]"
          :key="tab.id"
          type="button"
          class="px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer border"
          :class="
            activeTab === tab.id
              ? 'bg-[#0B3C5D] text-white border-[#0B3C5D] shadow-sm'
              : 'bg-white text-[#5A738E] border-[#E6E1D6] hover:text-[#0A2B42]'
          "
          @click="activeTab = tab.id as AdminTab"
        >
          <component :is="tab.icon" :size="15" />
          <span>{{ tab.label }}</span>
        </button>
      </nav>

      <div v-if="isLoading" class="py-16 text-center space-y-3">
        <div class="w-10 h-10 border-4 border-[#0B3C5D] border-t-transparent rounded-full animate-spin mx-auto" />
        <p class="text-xs text-[#5A738E]">Carregando dados em tempo real do PostgreSQL...</p>
      </div>

      <section v-else-if="activeTab === 'dashboard' && dashboard" class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div class="p-5 bg-white rounded-2xl border border-[#E6E1D6] shadow-sm">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#5A738E] block">Faturamento Total</span>
            <span class="font-serif-editorial text-2xl font-extrabold text-[#0B3C5D] mt-1 block">
              {{ formatCurrency(dashboard.totalRevenue) }}
            </span>
          </div>
          <div class="p-5 bg-white rounded-2xl border border-[#E6E1D6] shadow-sm">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#5A738E] block">Total de Pedidos</span>
            <span class="font-serif-editorial text-2xl font-extrabold text-[#0A2B42] mt-1 block">
              {{ dashboard.totalOrders }}
            </span>
          </div>
          <div class="p-5 bg-white rounded-2xl border border-[#E6E1D6] shadow-sm">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#5A738E] block">Colecionadores</span>
            <span class="font-serif-editorial text-2xl font-extrabold text-[#0A2B42] mt-1 block">
              {{ dashboard.totalCustomers }}
            </span>
          </div>
          <div class="p-5 bg-white rounded-2xl border border-[#E6E1D6] shadow-sm">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#5A738E] block">Itens no Catálogo</span>
            <span class="font-serif-editorial text-2xl font-extrabold text-[#0A2B42] mt-1 block">
              {{ dashboard.totalProducts }}
            </span>
          </div>
          <div class="p-5 bg-white rounded-2xl border border-[#E6E1D6] shadow-sm">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#5A738E] block">Newsletter</span>
            <span class="font-serif-editorial text-2xl font-extrabold text-[#05BFDB] mt-1 block">
              {{ dashboard.totalNewsletterSubscribers }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="p-6 bg-white rounded-3xl border border-[#E6E1D6] space-y-4">
            <h2 class="font-serif-editorial text-lg font-bold text-[#0A2B42]">Pedidos por Status</h2>
            <div class="space-y-2.5">
              <div
                v-for="(qty, statusKey) in dashboard.ordersByStatus"
                :key="statusKey"
                class="flex items-center justify-between p-3 rounded-xl bg-[#F7F4EE] border border-[#E6E1D6] text-xs"
              >
                <span class="font-bold text-[#0A2B42]">{{ statusKey }}</span>
                <span class="font-mono font-extrabold text-[#0B3C5D]">{{ qty }}</span>
              </div>
            </div>
          </div>

          <div class="p-6 bg-white rounded-3xl border border-[#E6E1D6] space-y-4">
            <div class="flex items-center gap-2">
              <AlertTriangle :size="18" class="text-[#E86A58]" />
              <h2 class="font-serif-editorial text-lg font-bold text-[#0A2B42]">Produtos com Estoque Baixo (≤ 15)</h2>
            </div>
            <div v-if="dashboard.lowStockProducts.length === 0" class="text-xs text-[#5A738E]">
              Todos os produtos estão com estoque confortável.
            </div>
            <div v-else class="space-y-2.5">
              <div
                v-for="prod in dashboard.lowStockProducts"
                :key="prod.id"
                class="flex items-center justify-between p-3 rounded-xl bg-[#FDF3F1] border border-[#F5C2BC] text-xs"
              >
                <span class="font-bold text-[#0A2B42]">{{ prod.name }}</span>
                <span class="font-mono font-extrabold text-[#E86A58]">{{ prod.stock }} un.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section v-else-if="activeTab === 'produtos'" class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E6E1D6]">
          <input
            v-model="productSearch"
            type="search"
            placeholder="Filtrar produtos por nome, praia ou UF..."
            class="w-full sm:w-80 text-xs px-3.5 py-2.5 rounded-xl bg-[#F7F4EE] border border-[#D6CFC0] focus:outline-none"
          />
          <button
            type="button"
            class="px-5 py-2.5 rounded-xl bg-[#0B3C5D] hover:bg-[#0A2B42] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            @click="openCreateProductModal"
          >
            <Plus :size="15" />
            <span>Novo Produto</span>
          </button>
        </div>

        <div class="bg-white rounded-3xl border border-[#E6E1D6] overflow-x-auto shadow-sm">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#F7F4EE] border-b border-[#E6E1D6] text-[10px] uppercase tracking-wider text-[#5A738E]">
              <tr>
                <th class="p-4">Produto</th>
                <th class="p-4">Tipo</th>
                <th class="p-4">Destino</th>
                <th class="p-4">Preço</th>
                <th class="p-4">Estoque</th>
                <th class="p-4">Status</th>
                <th class="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F0EDE4]">
              <tr v-for="p in filteredProducts" :key="p.id" class="hover:bg-[#FAF8F5]">
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <img :src="p.bottleImage" :alt="p.name" class="w-10 h-12 rounded-lg object-cover border border-[#E6E1D6]" />
                    <div>
                      <span class="font-bold text-[#0A2B42] block">{{ p.name }}</span>
                      <span class="text-[11px] font-mono text-[#5A738E]">/{{ p.slug }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-4 font-semibold">{{ p.productType === 'ACCESSORY' ? 'Acessório' : 'Garrafa' }}</td>
                <td class="p-4">{{ p.beachName }} ({{ p.uf }})</td>
                <td class="p-4 font-bold text-[#0B3C5D]">{{ formatCurrency(p.price) }}</td>
                <td class="p-4">
                  <div class="flex items-center gap-1.5">
                    <input
                      v-model.number="stockDrafts[p.id]"
                      type="number"
                      min="0"
                      class="w-16 px-2 py-1 rounded-lg bg-[#F7F4EE] border border-[#D6CFC0] font-mono text-xs"
                    />
                    <button
                      type="button"
                      class="px-2.5 py-1 rounded-lg bg-[#0B3C5D] text-white text-[11px] font-bold hover:bg-[#0A2B42] cursor-pointer"
                      @click="handleSaveStock(p)"
                    >
                      Salvar
                    </button>
                  </div>
                </td>
                <td class="p-4">
                  <span
                    class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border"
                    :class="p.active !== false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'"
                  >
                    {{ p.active !== false ? 'Ativo' : 'Inativo' }}
                  </span>
                </td>
                <td class="p-4 text-right space-x-2">
                  <button
                    type="button"
                    aria-label="Editar produto"
                    class="p-2 rounded-lg border border-[#D6CFC0] text-[#0A2B42] hover:bg-[#F7F4EE] cursor-pointer"
                    @click="openEditProductModal(p)"
                  >
                    <Edit3 :size="14" />
                  </button>
                  <button
                    v-if="p.active !== false"
                    type="button"
                    aria-label="Desativar produto"
                    class="p-2 rounded-lg border border-[#F5C2BC] text-[#E86A58] hover:bg-[#FDF3F1] cursor-pointer"
                    @click="handleDeactivateProduct(p)"
                  >
                    <Trash2 :size="14" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-else-if="activeTab === 'praias'" class="space-y-5">
        <div class="flex justify-end">
          <button
            type="button"
            class="px-5 py-2.5 rounded-xl bg-[#0B3C5D] hover:bg-[#0A2B42] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            @click="openCreateBeachModal"
          >
            <Plus :size="15" />
            <span>Nova Praia no Mapa</span>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="b in beaches"
            :key="b.id"
            class="p-5 bg-white rounded-3xl border border-[#E6E1D6] shadow-sm space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-[#E86A58]">{{ b.region }} · {{ b.uf }}</span>
                <h3 class="font-serif-editorial text-lg font-bold text-[#0A2B42]">{{ b.name }}</h3>
                <p class="text-[11px] text-[#5A738E]">{{ b.city }}, {{ b.state }}</p>
              </div>
              <button
                type="button"
                aria-label="Editar praia"
                class="p-2 rounded-lg border border-[#D6CFC0] text-[#0A2B42] hover:bg-[#F7F4EE] cursor-pointer"
                @click="openEditBeachModal(b)"
              >
                <Edit3 :size="14" />
              </button>
            </div>
            <p class="text-xs text-[#5A738E] line-clamp-2">{{ b.headline }}</p>
            <div class="text-[11px] font-mono text-[#0B3C5D] pt-2 border-t border-[#F0EDE4] flex justify-between">
              <span>{{ b.coordinates.lat.toFixed(4) }}, {{ b.coordinates.lng.toFixed(4) }}</span>
              <span>{{ b.active ? 'Ativa' : 'Oculta' }}</span>
            </div>
          </div>
        </div>
      </section>

      <section v-else-if="activeTab === 'pedidos'" class="space-y-5">
        <div class="flex flex-wrap items-center gap-2 bg-white p-4 rounded-2xl border border-[#E6E1D6]">
          <button
            v-for="st in ['ALL', 'PENDING', 'PAID', 'PREPARING_BOTTLE', 'SHIPPED', 'DELIVERED']"
            :key="st"
            type="button"
            class="px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer border"
            :class="
              orderStatusFilter === st
                ? 'bg-[#0B3C5D] text-white border-[#0B3C5D]'
                : 'bg-[#F7F4EE] text-[#5A738E] border-[#E6E1D6]'
            "
            @click="orderStatusFilter = st as 'ALL' | OrderStatus"
          >
            {{ st === 'ALL' ? `Todos (${orders.length})` : st }}
          </button>
        </div>

        <div class="space-y-4">
          <div
            v-for="order in filteredOrders"
            :key="order.id"
            class="p-5 bg-white rounded-3xl border border-[#E6E1D6] shadow-sm space-y-4"
          >
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EDE4] pb-3">
              <div class="flex flex-wrap items-center gap-2.5">
                <span class="font-mono text-sm font-extrabold text-[#0B3C5D]">{{ order.orderNumber }}</span>
                <span class="font-mono text-xs text-[#5A738E]">{{ order.trackingCode }}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border" :class="getStatusBadgeClass(order.status)">
                  {{ order.status }}
                </span>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm font-extrabold text-[#0A2B42]">{{ formatCurrency(order.total) }}</span>
                <button
                  v-if="order.status !== 'DELIVERED'"
                  type="button"
                  class="px-4 py-2 rounded-xl bg-[#0B3C5D] hover:bg-[#0A2B42] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  @click="handleAdvanceTracking(order)"
                >
                  <span>Avançar Etapa Sensorial</span>
                  <ArrowRight :size="13" />
                </button>
                <span v-else class="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 :size="14" />
                  <span>Concluído</span>
                </span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <span class="text-[10px] font-bold uppercase text-[#5A738E] block">Cliente</span>
                <p class="font-bold text-[#0A2B42]">{{ order.customer.name }}</p>
                <p class="text-[#5A738E]">{{ order.customer.email }}</p>
              </div>
              <div>
                <span class="text-[10px] font-bold uppercase text-[#5A738E] block">Entrega</span>
                <p class="font-bold text-[#0A2B42]">{{ order.shippingAddress.city }} - {{ order.shippingAddress.state }}</p>
                <p class="text-[#5A738E]">{{ order.shippingOption.name }}</p>
              </div>
              <div>
                <span class="text-[10px] font-bold uppercase text-[#5A738E] block">Pagamento Simulado</span>
                <p class="font-bold text-[#0A2B42]">
                  {{ order.paymentMethod }}
                  <span v-if="order.payment?.cardBrand"> · {{ order.payment.cardBrand }} •••• {{ order.payment.cardLast4 }} ({{ order.payment.installments }}x)</span>
                </p>
                <p class="font-mono text-[11px] text-[#5A738E]">{{ order.payment?.authProtocol }}</p>
              </div>
            </div>

            <div class="pt-2 border-t border-[#F0EDE4] flex flex-wrap gap-2">
              <span
                v-for="item in order.items"
                :key="item.id"
                class="px-3 py-1.5 rounded-xl bg-[#F7F4EE] border border-[#E6E1D6] text-[11px] text-[#0A2B42]"
              >
                <strong>{{ item.quantity }}x</strong> {{ item.product.name }}
                <span v-if="item.customization?.dedicationText" class="italic text-[#E86A58]"> — "{{ item.customization.dedicationText }}"</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section v-else-if="activeTab === 'cupons'" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 space-y-5">
          <div class="p-6 bg-white rounded-3xl border border-[#E6E1D6] space-y-4">
            <h2 class="font-serif-editorial text-lg font-bold text-[#0A2B42]">Novo Cupom Promocional</h2>
            <form class="grid grid-cols-1 sm:grid-cols-2 gap-3" @submit.prevent="handleCreateCoupon">
              <input
                v-model="newCouponCode"
                type="text"
                placeholder="Código (ex: VERAO15)"
                required
                class="text-xs uppercase font-bold px-3.5 py-2.5 rounded-xl bg-[#F7F4EE] border border-[#D6CFC0]"
              />
              <input
                v-model.number="newCouponPercent"
                type="number"
                min="1"
                max="90"
                placeholder="Desconto (%)"
                required
                class="text-xs px-3.5 py-2.5 rounded-xl bg-[#F7F4EE] border border-[#D6CFC0]"
              />
              <input
                v-model="newCouponDescription"
                type="text"
                placeholder="Descrição do cupom"
                class="sm:col-span-2 text-xs px-3.5 py-2.5 rounded-xl bg-[#F7F4EE] border border-[#D6CFC0]"
              />
              <button
                type="submit"
                class="sm:col-span-2 py-2.5 rounded-xl bg-[#0B3C5D] hover:bg-[#0A2B42] text-white text-xs font-bold cursor-pointer"
              >
                Criar Cupom
              </button>
            </form>
          </div>

          <div class="space-y-3">
            <div
              v-for="c in coupons"
              :key="c.id"
              class="p-4 bg-white rounded-2xl border border-[#E6E1D6] flex items-center justify-between gap-3"
            >
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-mono text-sm font-extrabold text-[#0B3C5D]">{{ c.code }}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F4EE] border border-[#D6CFC0]">
                    {{ c.discountPercent }}% OFF
                  </span>
                </div>
                <p class="text-xs text-[#5A738E]">{{ c.description }} · Usos: {{ c.usedCount }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                  :class="c.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-600 border-gray-200'"
                  @click="handleToggleCoupon(c)"
                >
                  {{ c.active ? 'Ativo' : 'Inativo' }}
                </button>
                <button
                  type="button"
                  aria-label="Excluir cupom"
                  class="p-2 rounded-xl text-[#E86A58] hover:bg-[#FDF3F1] cursor-pointer"
                  @click="handleDeleteCoupon(c.id)"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 p-6 bg-white rounded-3xl border border-[#E6E1D6] space-y-4">
          <div class="flex items-center gap-2">
            <Mail :size="18" class="text-[#0B3C5D]" />
            <h2 class="font-serif-editorial text-lg font-bold text-[#0A2B42]">
              Inscritos na Newsletter ({{ newsletter.length }})
            </h2>
          </div>
          <div v-if="newsletter.length === 0" class="text-xs text-[#5A738E]">
            Nenhum e-mail inscrito ainda.
          </div>
          <div v-else class="space-y-2 max-h-96 overflow-y-auto">
            <div
              v-for="sub in newsletter"
              :key="sub.id"
              class="p-3 rounded-xl bg-[#F7F4EE] border border-[#E6E1D6] flex items-center justify-between text-xs"
            >
              <span class="font-semibold text-[#0A2B42]">{{ sub.email }}</span>
              <span class="text-[11px] text-[#5A738E]">
                {{ new Date(sub.subscribedAt).toLocaleDateString('pt-BR') }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section v-else-if="activeTab === 'clientes'" class="bg-white rounded-3xl border border-[#E6E1D6] overflow-x-auto shadow-sm">
        <table class="w-full text-left text-xs">
          <thead class="bg-[#F7F4EE] border-b border-[#E6E1D6] text-[10px] uppercase tracking-wider text-[#5A738E]">
            <tr>
              <th class="p-4">Nome</th>
              <th class="p-4">E-mail</th>
              <th class="p-4">Perfil</th>
              <th class="p-4">Pedidos</th>
              <th class="p-4">Cadastro</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F0EDE4]">
            <tr v-for="u in users" :key="u.id" class="hover:bg-[#FAF8F5]">
              <td class="p-4 font-bold text-[#0A2B42]">{{ u.name }}</td>
              <td class="p-4 text-[#5A738E]">{{ u.email }}</td>
              <td class="p-4">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F4EE] border border-[#D6CFC0]">
                  {{ u.role }}
                </span>
              </td>
              <td class="p-4 font-mono font-bold text-[#0B3C5D]">{{ u.ordersCount }}</td>
              <td class="p-4 text-[#5A738E]">{{ new Date(u.createdAt).toLocaleDateString('pt-BR') }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>

    <FooterNavigation />

    <Teleport to="body">
      <div
        v-if="isProductModalOpen"
        class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0A2B42]/70 backdrop-blur-sm overflow-y-auto"
      >
        <div class="w-full max-w-2xl bg-[#F7F4EE] rounded-3xl border border-[#E6E1D6] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
          <div class="p-5 bg-white border-b border-[#E6E1D6] flex items-center justify-between">
            <h2 class="font-serif-editorial text-xl font-bold text-[#0A2B42]">
              {{ editingProductId ? 'Editar Produto' : 'Cadastrar Novo Produto' }}
            </h2>
            <button type="button" class="p-2 rounded-full hover:bg-[#EBE7DE] cursor-pointer" @click="isProductModalOpen = false">
              <X :size="18" />
            </button>
          </div>

          <form class="p-6 overflow-y-auto space-y-4 text-xs" @submit.prevent="handleSaveProduct">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Tipo *</label>
                <select v-model="productForm.productType" class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                  <option value="BOTTLE">Garrafa Colecionável</option>
                  <option value="ACCESSORY">Acessório</option>
                </select>
              </div>
              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Praia / Origem *</label>
                <select
                  v-model="productForm.beachId"
                  class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]"
                  @change="syncProductLocationFromBeach"
                >
                  <option v-for="b in beaches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.uf }})</option>
                </select>
              </div>

              <div class="sm:col-span-2">
                <label class="font-bold text-[#5A738E] block mb-1">Nome do Produto *</label>
                <input v-model="productForm.name" type="text" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Nome da Praia *</label>
                <input v-model="productForm.beachName" type="text" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Slug (opcional)</label>
                <input v-model="productForm.slug" type="text" placeholder="gerado-automaticamente" class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Cidade *</label>
                <input v-model="productForm.city" type="text" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="font-bold text-[#5A738E] block mb-1">Estado *</label>
                  <input v-model="productForm.state" type="text" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
                </div>
                <div>
                  <label class="font-bold text-[#5A738E] block mb-1">UF *</label>
                  <input v-model="productForm.uf" type="text" maxlength="2" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0] uppercase" />
                </div>
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Região *</label>
                <select v-model="productForm.region" class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                  <option v-for="reg in regions" :key="reg" :value="reg">{{ reg }}</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Tipo de Água *</label>
                <select v-model="productForm.waterType" class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                  <option v-for="wt in waterTypes" :key="wt" :value="wt">{{ wt }}</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Preço (R$) *</label>
                <input v-model.number="productForm.price" type="number" step="0.01" min="1" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Estoque Inicial *</label>
                <input v-model.number="productForm.stock" type="number" min="0" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Acabamento do Vidro *</label>
                <select v-model="productForm.glassFinish" class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                  <option v-for="gf in glassFinishes" :key="gf" :value="gf">{{ gf }}</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-[#5A738E] block mb-1">Volume *</label>
                <select v-model="productForm.volume" class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                  <option value="250ml">250ml</option>
                  <option value="500ml">500ml</option>
                  <option value="750ml">750ml</option>
                </select>
              </div>

              <div class="sm:col-span-2">
                <label class="font-bold text-[#5A738E] block mb-1">Tagline *</label>
                <input v-model="productForm.tagline" type="text" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div class="sm:col-span-2">
                <label class="font-bold text-[#5A738E] block mb-1">História da Garrafa *</label>
                <textarea v-model="productForm.story" rows="2" required class="w-full px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              </div>

              <div class="sm:col-span-2 space-y-2">
                <label class="font-bold text-[#5A738E] block">Imagem Principal (URL ou Upload) *</label>
                <div class="flex flex-wrap gap-2">
                  <input v-model="productForm.bottleImage" type="text" required class="flex-1 px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
                  <label class="px-3.5 py-2 rounded-xl bg-[#0B3C5D] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload :size="14" />
                    <span>{{ isUploadingImage ? 'Enviando...' : 'Upload' }}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleImageUpload" />
                  </label>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-4 pt-1">
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input v-model="productForm.isLimitedEdition" type="checkbox" />
                <span>Edição Limitada</span>
              </label>
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input v-model="productForm.isBestSeller" type="checkbox" />
                <span>Mais Vendido</span>
              </label>
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input v-model="productForm.isNewRelease" type="checkbox" />
                <span>Lançamento</span>
              </label>
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-[#E6E1D6]">
              <button type="button" class="px-4 py-2 rounded-xl bg-white border border-[#D6CFC0] font-bold cursor-pointer" @click="isProductModalOpen = false">
                Cancelar
              </button>
              <button
                type="submit"
                :disabled="isSavingProduct"
                class="px-5 py-2 rounded-xl bg-[#0B3C5D] hover:bg-[#0A2B42] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {{ isSavingProduct ? 'Salvando...' : 'Salvar Produto' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div
        v-if="isBeachModalOpen"
        class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0A2B42]/70 backdrop-blur-sm overflow-y-auto"
      >
        <div class="w-full max-w-xl bg-[#F7F4EE] rounded-3xl border border-[#E6E1D6] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
          <div class="p-5 bg-white border-b border-[#E6E1D6] flex items-center justify-between">
            <h2 class="font-serif-editorial text-xl font-bold text-[#0A2B42]">
              {{ editingBeachId ? 'Editar Praia' : 'Cadastrar Nova Praia' }}
            </h2>
            <button type="button" class="p-2 rounded-full hover:bg-[#EBE7DE] cursor-pointer" @click="isBeachModalOpen = false">
              <X :size="18" />
            </button>
          </div>

          <form class="p-6 overflow-y-auto space-y-3 text-xs" @submit.prevent="handleSaveBeach">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input v-model="beachForm.name" type="text" placeholder="Nome da Praia *" required class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <input v-model="beachForm.city" type="text" placeholder="Cidade *" required class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <input v-model="beachForm.state" type="text" placeholder="Estado *" required class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <input v-model="beachForm.uf" type="text" placeholder="UF *" maxlength="2" required class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0] uppercase" />
              <select v-model="beachForm.region" class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                <option v-for="reg in regions" :key="reg" :value="reg">{{ reg }}</option>
              </select>
              <select v-model="beachForm.waterType" class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]">
                <option v-for="wt in waterTypes" :key="wt" :value="wt">{{ wt }}</option>
              </select>
              <input v-model.number="beachForm.lat" type="number" step="0.0001" placeholder="Latitude *" required class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <input v-model.number="beachForm.lng" type="number" step="0.0001" placeholder="Longitude *" required class="px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <input v-model="beachForm.headline" type="text" placeholder="Headline editorial *" required class="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <textarea v-model="beachForm.description" rows="2" placeholder="Descrição *" required class="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <textarea v-model="beachForm.history" rows="2" placeholder="História *" required class="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
              <input v-model="beachForm.coverImage" type="text" placeholder="URL da Foto de Capa *" required class="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-[#D6CFC0]" />
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-[#E6E1D6]">
              <button type="button" class="px-4 py-2 rounded-xl bg-white border border-[#D6CFC0] font-bold cursor-pointer" @click="isBeachModalOpen = false">
                Cancelar
              </button>
              <button
                type="submit"
                :disabled="isSavingBeach"
                class="px-5 py-2 rounded-xl bg-[#0B3C5D] hover:bg-[#0A2B42] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {{ isSavingBeach ? 'Salvando...' : 'Salvar Praia' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
