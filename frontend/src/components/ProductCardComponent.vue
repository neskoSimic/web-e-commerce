<script setup lang="ts">
import EditProductComponent from '@/components/EditProductComponent.vue'
import { getSocket } from '@/services/socket'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { productSchema } from '@/validation'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { z } from 'zod'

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
interface GetProductRes {
  failed: boolean
  product?: ProductDto
  code?: string
}
interface PatchProductError {
  failed: boolean
  code?: 'NOT_AUTHENTICATED' | 'NOT_YOURS' | 'INVALID_DATA' | 'BAD_IMAGE_DATA' | 'NO_SUCH_ENTITY'
}

const route = useRoute()
const toastStore = useToastStore()
const authStore = useAuthStore()
const router = useRouter()

const socket = getSocket()

const productId = computed(() => {
  const id =
    (route.params.id as string | undefined) || (route.params.productId as string | undefined)
  return id ?? null
}) /// SOCKETTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
const onProductUpdate = (payload: { product_id: string; quantity: number }) => {
  if (!product.value) return
  if (!productId.value) return

  // update samo ako gledamo taj proizvod
  if (payload.product_id === productId.value) {
    product.value.quantity = payload.quantity

    // ako je user izabrao preveliku količinu, spusti je
    if (purchaseQuantity.value > payload.quantity) {
      purchaseQuantity.value = Math.max(1, payload.quantity)
    }
  }
}

const product = ref<ProductDto | null>(null)
const isLoading = ref(false)
const isBuying = ref(false)
const isEditing = ref(false)
const isFetchingImageEdit = ref(false)
const previewImage = ref<string | null>(null)

type ProductSchemaType = z.infer<typeof productSchema>
type EditFormModel = ProductSchemaType & { image_url: string }
interface CreateOrderError {
  failed: boolean
  code?:
    | 'NOT_AUTHENTICATED'
    | 'INVALID_DATA'
    | 'NO_SUCH_ENTITY'
    | 'OUT_OF_STOCK'
    | 'NOT_ENOUGH_STOCK'
    | 'NOT_YOURS'
}

const editError = ref('')
const isSavingEdit = ref(false)

const purchaseQuantity = ref<number>(1)

const isCreator = computed(() => {
  if (!product.value) return false
  const currentUserId = authStore.userId
  if (!currentUserId) return false
  return currentUserId === product.value.creator.user_id
})

const isOutOfStock = computed(() => product.value?.quantity === 0)

const isBuyDisabled = computed(() => {
  if (!product.value) return true
  if (isOutOfStock.value) return true
  if (purchaseQuantity.value == null) return true
  if (purchaseQuantity.value <= 0) return true
  if (purchaseQuantity.value > product.value.quantity) return true
  return false
})
const isQuantityTooHigh = computed(() => {
  if (!product.value) return false
  return purchaseQuantity.value > product.value.quantity
})

const formatPrice = (value: number) => value.toFixed(2)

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

const fetchProduct = async () => {
  const productId =
    (route.params.id as string | undefined) || (route.params.productId as string | undefined)

  if (!productId) {
    toastStore.show('Product ID is missing in the URL.', 'error')
    return
  }

  try {
    isLoading.value = true

    const response = await fetch(`http://localhost:3001/products/${productId}`)

    if (!response.ok) {
      toastStore.show('Failed to load product details.', 'error')
      return
    }

    const data = (await response.json()) as GetProductRes
    console.log('GET PRODUCT RESPONSE:', data)

    if (data.failed) {
      if (data.code === 'NO_SUCH_ENTITY') {
        toastStore.show('Product does not exist.', 'error')
      } else {
        toastStore.show('Failed to load product details.', 'error')
      }
      return
    }

    if (!data.product) {
      toastStore.show('Product data is missing in response.', 'error')
      return
    }

    product.value = data.product
    purchaseQuantity.value = 1
  } catch (error) {
    console.error(error)
    toastStore.show('Unexpected error while loading product details.', 'error')
  } finally {
    isLoading.value = false
  }
}

const handleBuy = async () => {
  if (!product.value) return

  if (!authStore.token) {
    toastStore.show('Please login to continue.', 'error')
    return
  }

  if (isOutOfStock.value) {
    toastStore.show('This product is out of stock.', 'error')
    return
  }

  if (isBuyDisabled.value) {
    toastStore.show('Invalid quantity selected.', 'error')
    return
  }

  try {
    isBuying.value = true

    const value = product.value.price
    const quantity = purchaseQuantity.value
    const userId = authStore.userId
    const productId = product.value.product_id

    const response = await fetch('http://localhost:3001/orders/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authStore.token ? `Bearer ${authStore.token}` : '',
      },
      body: JSON.stringify({
        value,
        quantity,
        user_id: userId,
        product_id: productId,
      }),
    })

    let data: CreateOrderError | null = null

    try {
      data = (await response.json()) as CreateOrderError
    } catch {
      data = null
    }

    if (data?.failed) {
      console.log('CREATE ORDER ERROR CODE:', data.code)

      switch (data.code) {
        case 'NOT_AUTHENTICATED':
          toastStore.show('You are not authenticated.', 'error')
          break

        case 'INVALID_DATA':
          toastStore.show('Invalid order data.', 'error')
          break

        case 'NO_SUCH_ENTITY':
          toastStore.show('Product does not exist anymore.', 'error')
          break

        case 'OUT_OF_STOCK':
        case 'NOT_ENOUGH_STOCK':
          toastStore.show('This product is out of stock or does not have enough quantity.', 'error')
          fetchProduct()
          break

        case 'NOT_YOURS':
          toastStore.show('You cannot create order for another user.', 'error')
          break

        default:
          toastStore.show('Failed to create order. Please try again.', 'error')
      }

      return
    }

    if (!response.ok) {
      toastStore.show('Failed to create order. Please try again later.', 'error')
      return
    }

    toastStore.show('Order has been created successfully.', 'success')

    router.push({ name: 'my-profile' })
  } catch (error) {
    toastStore.show('Unexpected error while creating order.', 'error')
  } finally {
    isBuying.value = false
  }
}

const handleEdit = () => {
  if (!product.value) return

  if (!isCreator.value) {
    toastStore.show('You can edit only your own products.', 'error')
    return
  }

  isEditing.value = true
  editError.value = ''
}

const cancelEdit = () => {
  isEditing.value = false
  editError.value = ''
}

const saveChanges = async (payload: EditFormModel) => {
  console.log('SAVE PAYLOAD:', payload)
  if (!product.value) return

  if (!authStore.token) {
    toastStore.show('You must be logged in to edit products.', 'error')
    return
  }

  if (!isCreator.value) {
    toastStore.show('You can edit only your own products.', 'error')
    return
  }

  const title = payload.title.trim()
  const description = (payload.description ?? '').trim()
  const price = Number(payload.price)
  const quantity = Number(payload.quantity)
  const imageUrl = payload.image_url.trim()

  try {
    isSavingEdit.value = true

    const response = await fetch(`http://localhost:3001/products/${product.value.product_id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authStore.token ? `Bearer ${authStore.token}` : '',
      },
      body: JSON.stringify({
        title,
        description: description || undefined,
        price,
        quantity,
        image_url: imageUrl,
      }),
    })

    let data: PatchProductError | null = null

    try {
      data = (await response.json()) as PatchProductError
    } catch {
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
        case 'BAD_IMAGE_DATA':
          toastStore.show('Invalid image URL.', 'error')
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
      toastStore.show('Failed to update product.', 'error')
      return
    }
    product.value.title = title
    product.value.description = description || undefined
    product.value.price = price
    product.value.quantity = quantity
    product.value.image_url = imageUrl

    toastStore.show('Product has been updated successfully.', 'success')
    isEditing.value = false
    previewImage.value = null
  } catch (error) {
    toastStore.show('Unexpected error while updating product.', 'error')
  } finally {
    isSavingEdit.value = false
  }
}

onMounted(() => {
  fetchProduct()
  if (productId.value) {
    socket?.emit('product:join', productId.value)
  }

  socket?.on('product:update', onProductUpdate)
})
onBeforeUnmount(() => {
  if (productId.value) {
    socket?.emit('product:leave', productId.value)
  }
  socket?.off('product:update', onProductUpdate)
})
</script>

<template>
  <section
    class="min-h-svh w-full bg-linear-to-br from-black via-slate-900 to-blue-900 text-white flex items-center justify-center px-4 py-10"
  >
    <div class="w-full max-w-3xl">
      <p v-if="isLoading" class="text-center text-slate-300">Loading product...</p>

      <div
        v-else-if="product"
        class="bg-black/40 border border-blue-500/40 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur"
      >
        <div class="flex flex-col md:flex-row gap-6">
          <img
            :src="isEditing && previewImage ? previewImage : product.image_url"
            :alt="product.title"
            class="w-56 h-56 md:w-64 md:h-64 object-cover rounded-xl ring-1 ring-white/20 shadow-lg"
          />

          <div class="md:w-1/2 flex flex-col gap-3">
            <template v-if="!isEditing">
              <h1 class="text-2xl md:text-3xl font-bold text-white">
                {{ product.title }}
              </h1>

              <p class="text-sm text-slate-300">
                {{ product.description || 'No description provided.' }}
              </p>

              <div class="mt-2">
                <span class="text-slate-400 text-xs uppercase tracking-wide">Price</span>
                <p class="text-2xl font-semibold text-emerald-400">
                  {{ formatPrice(product.price) }} €
                </p>
              </div>

              <div class="flex flex-col gap-1 mt-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-slate-400 uppercase tracking-wide text-xs">Quantity</span>
                  <span class="font-semibold">
                    {{ product.quantity }}
                  </span>
                </div>

                <div class="flex justify-between">
                  <span class="text-slate-400 uppercase tracking-wide text-xs">Creator</span>
                  <span class="font-semibold text-blue-300">
                    {{ product.creator.username }}
                  </span>
                </div>

                <div class="flex justify-between">
                  <span class="text-slate-400 uppercase tracking-wide text-xs">Created at</span>
                  <span class="text-slate-200">
                    {{ formatDateTime(product.created_at) }}
                  </span>
                </div>
              </div>

              <div class="mt-6">
                <button
                  v-if="isCreator"
                  type="button"
                  @click="handleEdit"
                  class="inline-flex items-center px-6 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-sm font-semibold shadow-lg transition"
                >
                  Edit product
                </button>

                <template v-else>
                  <div class="mb-3 text-sm">
                    <span class="text-slate-400 uppercase tracking-wide text-xs">In stock:</span>
                    <span class="ml-1 font-semibold">{{ product.quantity }}</span>
                  </div>

                  <span
                    v-if="isOutOfStock"
                    class="inline-flex items-center px-4 py-2 rounded-full bg-red-600/80 text-sm font-semibold"
                  >
                    Out of stock
                  </span>

                  <template v-else>
                    <div class="flex items-end gap-3 mb-3">
                      <div class="flex flex-col">
                        <label
                          for="quantityToBuy"
                          class="text-slate-400 uppercase tracking-wide text-xs mb-1"
                        >
                          Quantity to buy
                        </label>
                        <input
                          id="quantityToBuy"
                          v-model.number="purchaseQuantity"
                          type="number"
                          min="1"
                          :max="product.quantity"
                          class="w-24 border border-slate-500 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p class="text-[11px] text-slate-300 mt-1">Max: {{ product.quantity }}</p>
                        <p
                          v-if="isQuantityTooHigh"
                          class="text-[12px] text-red-400 font-medium mt-1"
                        >
                          You cannot buy more than available stock.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      @click="handleBuy"
                      :disabled="isBuyDisabled || isBuying"
                      class="inline-flex items-center px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold shadow-lg transition"
                    >
                      <span v-if="isBuying">Buying...</span>
                      <span v-else>Buy product</span>
                    </button>
                  </template>
                </template>
              </div>
            </template>

            <template v-else>
              <EditProductComponent
                :product="{
                  title: product.title,
                  description: product.description,
                  price: product.price,
                  quantity: product.quantity,
                  image_url: product.image_url,
                }"
                :is-saving="isSavingEdit"
                @cancel="cancelEdit"
                @save="saveChanges"
                @image-change="previewImage = $event"
              />
            </template>
          </div>
        </div>
      </div>

      <p v-else class="text-center text-slate-300">Product not found.</p>
    </div>
  </section>
</template>
