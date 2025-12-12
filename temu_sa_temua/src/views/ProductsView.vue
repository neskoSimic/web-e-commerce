<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { z } from 'zod'
import { editProductSchema } from '../validation'

interface ProductCreator {
  user_id: string
  username: string
}

interface ProductDto {
  product_id: string
  title: string
  description?: string
  price: number
  quantity: number
  image_url: string
  creator: ProductCreator
  created_at: string
  updated_at: string
}

interface ProductListingPage {
  products: ProductDto[]
  total: number
}
interface ApiError {
  failed: boolean
  code?: 'NOT_AUTHENTICATED' | 'NOT_YOURS' | 'INVALID_DATA' | 'NO_SUCH_ENTITY'
}
interface DeleteProductError {
  failed: boolean
  code?: 'NOT_AUTHENTICATED' | 'NOT_YOURS' | 'NO_SUCH_ENTITY'
}

const router = useRouter()
const route = useRoute()
const toastStore = useToastStore()
const authStore = useAuthStore()

const showOnlyMine = ref(false)
const creatorFilter = ref<string | null>(null)
const products = ref<ProductDto[]>([])
const currentPage = ref(1)
const limit = ref(6)
const total = ref(0)
const isLoading = ref(false)
const editingProductId = ref<string | null>(null)
const editedTitle = ref('')
const isSavingEdit = ref(false)
const isDeletingId = ref<string | null>(null)
const editError = ref<string | null>(null)

const totalPages = computed(() => {
  if (total.value === 0) return 1
  return Math.max(1, Math.ceil(total.value / limit.value))
})

const formatDateTime = (value: string) => {
  const d = new Date(value)
  return d.toLocaleString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatPrice = (value: number) => value.toFixed(2)

const isMyProduct = (product: ProductDto) => {
  const currentUserId = authStore.userId
  return !!currentUserId && currentUserId === product.creator.user_id
}

const fetchProducts = async (page: number) => {
  try {
    isLoading.value = true

    if (page < 1) page = 1

    const params = new URLSearchParams({
      limit: String(limit.value),
      page: String(page),
    })

    if (creatorFilter.value) {
      params.set('creator', creatorFilter.value)
    }

    const response = await fetch(
      `https://temufromtemu-86jb.onrender.com/products/?${params.toString()}`,
    )

    if (!response.ok) {
      toastStore.show('Failed to load products.', 'error')
      return
    }

    const data = (await response.json()) as ProductListingPage

    products.value = data.products
    total.value = data.total
    currentPage.value = page
  } catch (error) {
    toastStore.show('Unexpected error while loading products.', 'error')
  } finally {
    isLoading.value = false
  }
}
const updateQuery = (page: number) => {
  const newQuery: Record<string, any> = { ...route.query, page: String(page) }
  if (creatorFilter.value) {
    newQuery.creator = creatorFilter.value
  } else {
    delete newQuery.creator
  }
  router.replace({ name: route.name as string, query: newQuery })
}

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  updateQuery(page)
  fetchProducts(page)
}

const openProductDetails = (product: ProductDto) => {
  router.push({ name: 'product-details', params: { id: product.product_id } })
}

const filterByCreator = (creatorId: string) => {
  creatorFilter.value = creatorId
  showOnlyMine.value = authStore.userId === creatorId
  goToPage(1)
}

const toggleMyProducts = () => {
  if (!showOnlyMine.value) {
    if (!authStore.userId) {
      toastStore.show('You must be logged in to filter by your products.', 'error')
      return
    }
    showOnlyMine.value = true
    creatorFilter.value = authStore.userId
  } else {
    showOnlyMine.value = false
    creatorFilter.value = null
  }
  goToPage(1)
}

const startEdit = (product: ProductDto) => {
  if (!isMyProduct(product)) {
    toastStore.show('You can edit only your own products.', 'error')
    return
  }
  editingProductId.value = product.product_id
  editedTitle.value = product.title
}

const cancelEdit = () => {
  editingProductId.value = null
  editedTitle.value = ''
}
function validateField(field: 'editedTitle') {
  const value = editedTitle.value
  const fieldSchema = editProductSchema.shape[field]
  const result = (fieldSchema as z.ZodTypeAny).safeParse(value)

  if (!result.success) {
    const firstIssue = result.error.issues[0]
    editError.value = firstIssue?.message ?? 'Invalid title'
  } else {
    editError.value = null
  }
}
const saveTitle = async (product: ProductDto) => {
  if (!isMyProduct(product)) {
    toastStore.show('You can edit only your own products.', 'error')
    return
  }

  const newTitle = editedTitle.value.trim()

  try {
    isSavingEdit.value = true

    const response = await fetch(
      `https://temufromtemu-86jb.onrender.com/products/${product.product_id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authStore.token ? `Bearer ${authStore.token}` : '',
        },
        body: JSON.stringify({
          title: newTitle,
          description: product.description,
          price: product.price,
          quantity: product.quantity,
          image_url: product.image_url,
        }),
      },
    )

    let data: ApiError | null = null

    try {
      data = (await response.json()) as ApiError
    } catch (e) {
      data = null
    }

    if (data?.failed) {
      switch (data.code) {
        case 'NOT_AUTHENTICATED':
          toastStore.show('You are not authenticated.', 'error')
          break

        case 'NOT_YOURS':
          toastStore.show('You can edit only your own products.', 'error')
          break

        case 'INVALID_DATA':
          toastStore.show('Invalid product data.', 'error')
          break

        case 'NO_SUCH_ENTITY':
          toastStore.show('Product does not exist.', 'error')
          break

        default:
          toastStore.show('Failed to update product.', 'error')
      }

      return
    }
    if (!response.ok) {
      toastStore.show('Failed to edit product.', 'error')
      return
    }

    product.title = newTitle
    toastStore.show('Product title has been updated.', 'success')
    editingProductId.value = null
    editedTitle.value = ''
  } catch (error) {
    toastStore.show('Unexpected error while updating product.', 'error')
  } finally {
    isSavingEdit.value = false
  }
}

const confirmDelete = async (product: ProductDto) => {
  if (!isMyProduct(product)) {
    toastStore.show('You can delete only your own products.', 'error')
    return
  }

  const confirmed = window.confirm(
    'Are you sure you want to delete this product? This action cannot be undone.',
  )

  if (!confirmed) return

  try {
    isDeletingId.value = product.product_id

    const response = await fetch(
      `https://temufromtemu-86jb.onrender.com/products/${product.product_id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: authStore.token ? `Bearer ${authStore.token}` : '',
        },
      },
    )
    let data: DeleteProductError | null = null

    try {
      data = (await response.json()) as DeleteProductError
    } catch {
      data = null
    }
    if (data?.failed) {
      switch (data.code) {
        case 'NOT_AUTHENTICATED':
          toastStore.show('You are not authenticated.', 'error')
          break

        case 'NOT_YOURS':
          toastStore.show('You can delete only your own products.', 'error')
          break

        case 'NO_SUCH_ENTITY':
          toastStore.show('Product does not exist.', 'error')
          break

        default:
          toastStore.show('Failed to delete product.', 'error')
      }
      return
    }

    if (!response.ok) {
      toastStore.show('Failed to delete product.', 'error')
      return
    }

    products.value = products.value.filter((p) => p.product_id !== product.product_id)
    total.value = Math.max(0, total.value - 1)
    toastStore.show('Product has been deleted.', 'success')
    fetchProducts(currentPage.value)

    // stranica prazna i nismo na njoj vrati jednu nazad
    if (!products.value.length && currentPage.value > 1) {
      goToPage(currentPage.value - 1)
    }
  } catch (error) {
    toastStore.show('Unexpected error while deleting product.', 'error')
  } finally {
    isDeletingId.value = null
  }
}
function applyRouteFilters() {
  //pomocna funckija za rjesavanja kada odaberem korisnmika i samo njegove prozivode da products vrati i fewtchujer sve prozivode
  const qCreator = route.query.creator
  if (typeof qCreator === 'string') {
    creatorFilter.value = qCreator
    showOnlyMine.value = authStore.userId === qCreator
  } else {
    creatorFilter.value = ''
    showOnlyMine.value = false
  }

  const qPage = route.query.page
  let pageNum = 1

  if (typeof qPage === 'string') {
    const p = Number(qPage)
    if (Number.isInteger(p) && p >= 1) {
      pageNum = p
    }
  }

  currentPage.value = pageNum

  fetchProducts(currentPage.value)
}

watch(
  () => route.query,
  () => {
    applyRouteFilters()
  },
)

onMounted(() => {
  applyRouteFilters()
})
</script>

<template>
  <section
    class="min-h-svh w-full bg-linear-to-br from-black via-slate-900 to-blue-900 text-white flex flex-col items-center py-10 px-4"
  >
    <h1 class="text-3xl md:text-4xl font-bold mb-6 text-center">All products</h1>

    <div class="mb-8 flex justify-center w-full">
      <div
        class="inline-flex items-center gap-2 bg-black/40 border border-blue-500/40 rounded-full px-4 py-2"
      >
        <button
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage === 1 || isLoading"
          class="px-3 py-1 rounded-full text-xs md:text-sm border border-transparent disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-400"
        >
          Prev
        </button>

        <div class="flex items-center gap-1 text-xs md:text-sm">
          <span class="font-medium">Page</span>
          <span class="px-2 py-0.5 rounded-full bg-blue-600/70">
            {{ currentPage }}
          </span>
          <span class="text-slate-300">/ {{ totalPages }}</span>
        </div>

        <button
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage === totalPages || isLoading"
          class="px-3 py-1 rounded-full text-xs md:text-sm border border-transparent disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-400"
        >
          Next
        </button>
      </div>
    </div>

    <div class="mb-6 flex justify-center w-full">
      <button
        type="button"
        @click="toggleMyProducts"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs md:text-sm transition"
        :class="
          showOnlyMine
            ? 'bg-blue-600 border-blue-400 text-white'
            : 'bg-black/40 border-blue-500/40 text-slate-200'
        "
      >
        <span
          class="inline-block w-2 h-2 rounded-full"
          :class="showOnlyMine ? 'bg-emerald-300' : 'bg-slate-400'"
        ></span>
        <span>
          {{ showOnlyMine ? 'My products only' : 'All products' }}
        </span>
      </button>
    </div>

    <div class="w-full max-w-5xl">
      <div class="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-start">
        <article
          v-for="product in products"
          :key="product.product_id"
          @click="openProductDetails(product)"
          class="bg-black/40 border border-blue-500/40 rounded-2xl shadow-xl p-4 md:p-5 backdrop-blur-sm cursor-pointer flex flex-col hover:border-blue-400 hover:-translate-y-1 hover:shadow-2xl transition"
        >
          <div class="w-full mb-3">
            <img
              :src="product.image_url"
              :alt="product.title"
              class="w-full h-40 object-cover rounded-xl"
            />
          </div>

          <div class="flex items-start justify-between gap-2 mb-2">
            <h2 class="text-lg font-semibold line-clamp-2">
              {{ product.title }}
            </h2>
            <span class="text-emerald-400 font-bold whitespace-nowrap">
              {{ formatPrice(product.price) }} €
            </span>
          </div>

          <p class="text-xs text-slate-300 line-clamp-3 mb-3">
            {{ product.description || 'No description provided.' }}
          </p>

          <div class="mt-auto pt-3 border-t border-blue-500/30 text-xs space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-400 uppercase tracking-wide">Quantity</span>
              <span class="font-semibold">{{ product.quantity }}</span>
            </div>

            <div class="flex justify-between items-center gap-2">
              <span class="text-slate-400 uppercase tracking-wide">Creator</span>

              <button
                type="button"
                class="font-semibold text-blue-300 hover:underline text-right"
                @click.stop="filterByCreator(product.creator.user_id)"
              >
                {{ product.creator.username }}
              </button>
            </div>

            <div class="flex justify-between">
              <span class="text-slate-400 uppercase tracking-wide">Created at</span>
              <span>{{ formatDateTime(product.created_at) }}</span>
            </div>

            <div v-if="isMyProduct(product)" class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                class="text-xs px-2 py-1 rounded-full border border-amber-400 text-amber-300 hover:bg-amber-500/10"
                @click.stop="startEdit(product)"
                :disabled="isSavingEdit && editingProductId === product.product_id"
              >
                Rename
              </button>
              <button
                type="button"
                class="text-xs px-2 py-1 rounded-full border border-red-500 text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                @click.stop="confirmDelete(product)"
                :disabled="isDeletingId === product.product_id"
              >
                {{ isDeletingId === product.product_id ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>

          <div
            v-if="editingProductId === product.product_id"
            class="mt-3 pt-3 border-t border-blue-500/30 text-xs"
            @click.stop
          >
            <label class="block mb-1 text-slate-300">New title</label>
            <input
              v-model="editedTitle"
              @input="validateField('editedTitle')"
              type="text"
              class="w-full border border-slate-500 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p v-if="editError" class="text-red-400 text-[12px] mt-1">
              {{ editError }}
            </p>

            <div class="flex justify-end gap-2 mt-2">
              <button
                type="button"
                class="px-3 py-1 rounded-full text-xs border border-slate-500 hover:bg-slate-700/40"
                @click.stop="cancelEdit"
                :disabled="isSavingEdit"
              >
                Cancel
              </button>
              <button
                type="button"
                class="px-3 py-1 rounded-full text-xs bg-amber-500 hover:bg-amber-600 text-black font-semibold disabled:opacity-50"
                @click.stop="saveTitle(product)"
                :disabled="isSavingEdit"
              >
                {{ isSavingEdit ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </div>
        </article>
      </div>

      <p v-if="!isLoading && !products.length" class="text-center text-slate-300 mt-6">
        There are no products yet.
      </p>

      <p v-if="isLoading" class="text-center text-slate-300 mt-4">Loading products...</p>
    </div>
  </section>
</template>
