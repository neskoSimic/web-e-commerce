<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

interface Order {
  order_id: string
  value: number
  quantity: number
  created_at: string
}
function formatPrice(value: unknown): string {
  if (value === null || value === undefined) return '-'

  const num = typeof value === 'number' ? value : Number(value)

  if (Number.isNaN(num)) return String(value)

  return num.toFixed(2)
}

const authStore = useAuthStore()
const toastStore = useToastStore()

const orders = ref<Order[]>([])
const total = ref(0)
const pageSize = Math.min(Math.max(10, 1), 25)
const currentPage = ref(1)
const isLoading = ref(false)

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

const API_BASE_URL = 'https://temufromtemu-86jb.onrender.com'

async function fetchOrders(page = 1) {
  if (!authStore.userId) {
    toastStore.show('User ID is missing. Please log in again.', 'error')
    return
  }

  isLoading.value = true

  try {
    const url = `${API_BASE_URL}/orders/${authStore.userId}?limit=${pageSize}&page=${page}`

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: authStore.token ? `Bearer ${authStore.token}` : '',
      },
    })

    const data = await response.json()

    if (data.failed) {
      const code = data.code as string

      if (code === 'NOT_AUTHENTICATED') {
        toastStore.show('You are not authenticated.', 'error')
      } else if (code === 'NOT_YOURS') {
        toastStore.show('You cannot view orders of another user.', 'error')
      } else if (code === 'NO_SUCH_ENTITY') {
        toastStore.show('User does not exist or has no orders.', 'error')
      } else if (code === 'INVALID_DATA') {
        toastStore.show('Invalid parameters for orders listing.', 'error')
      } else {
        toastStore.show('Failed to load orders. Please try again.', 'error')
      }

      return
    }

    orders.value = data.orders ?? []
    total.value = data.total ?? 0
    currentPage.value = page
  } catch (err) {
    toastStore.show('Failed to load orders. Please try again.', 'error')
  } finally {
    isLoading.value = false
  }
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) return
  fetchOrders(page)
}

function formatDateTime(value: string) {
  const date = new Date(value)
  return date.toLocaleString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => {
  fetchOrders(1)
})
</script>

<template>
  <section
    class="min-h-svh w-full bg-linear-to-br from-black via-slate-900 to-blue-900 text-white flex flex-col items-center py-10 px-4"
  >
    <h1 class="text-3xl md:text-4xl font-bold mb-6 text-center">Tvoje porudžbine</h1>

    <div class="mb-8 flex justify-center w-full">
      <div
        class="inline-flex items-center gap-2 bg-black/40 border border-blue-500/40 rounded-full px-4 py-2"
      >
        <button
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage === 1"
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
          :disabled="currentPage === totalPages"
          class="px-3 py-1 rounded-full text-xs md:text-sm border border-transparent disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-400"
        >
          Next
        </button>
      </div>
    </div>

    <div class="w-full max-w-4xl grid gap-5">
      <article
        v-for="order in orders"
        :key="order.order_id"
        class="bg-black/40 border border-blue-500/40 rounded-2xl shadow-xl p-4 md:p-5 backdrop-blur-sm"
      >
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
          <h2 class="text-lg md:text-xl font-semibold">
            Order ID:
            <span class="text-blue-400 font-mono">{{ order.order_id }}</span>
          </h2>

          <div class="text-xs md:text-sm text-slate-300">
            <span class="block md:inline text-slate-400 mr-1">Created at:</span>
            <span>{{ formatDateTime(order.created_at) }}</span>
          </div>
        </div>

        <div class="grid md:grid-cols-4 gap-3 text-sm">
          <div class="flex flex-col">
            <span class="text-slate-400 text-xs uppercase tracking-wide"> Product value </span>
            <span class="font-semibold">{{ formatPrice(order.value) }} €</span>
          </div>

          <div class="flex flex-col">
            <span class="text-slate-400 text-xs uppercase tracking-wide"> Quantity </span>
            <span class="font-semibold">{{ order.quantity }}</span>
          </div>

          <div class="flex flex-col">
            <span class="text-slate-400 text-xs uppercase tracking-wide"> Total price </span>
            <span class="font-semibold text-emerald-400">
              {{ formatPrice(order.value * order.quantity) }} €
            </span>
          </div>

          <div class="flex flex-col">
            <span class="text-slate-400 text-xs uppercase tracking-wide"> Price per item </span>
            <span class="font-semibold text-slate-100"> {{ formatPrice(order.value) }} € </span>
          </div>
        </div>
      </article>

      <p v-if="!orders.length" class="text-center text-slate-300">You currently have no orders.</p>
    </div>
  </section>
</template>
