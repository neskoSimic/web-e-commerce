<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { z } from 'zod'
import productImage from '../assets/download.png'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { productSchema } from '../validation'
type ProductInput = z.infer<typeof productSchema>

const router = useRouter()
const toastStore = useToastStore()
const authStore = useAuthStore()

const product = ref<{
  title: string
  description: string
  price: number | null
  quantity: number | null
  image: string
}>({
  title: '',
  description: '',
  price: null,
  quantity: null,
  image: productImage,
})

const errors = ref<Partial<Record<keyof ProductInput, string>>>({})

const isSubmitting = ref(false)
const isFetchingImage = ref(false)
const fetchRandomImage = async () => {
  try {
    isFetchingImage.value = true
    const response = await fetch(`https://picsum.photos/600/400?random=${Date.now()}`)
    product.value.image = response.url
    toastStore.show('Random product image fetched.', 'success')
  } catch (error) {
    toastStore.show('Failed to fetch product image.', 'error')
  } finally {
    isFetchingImage.value = false
  }
}

const makeValidationData = (): ProductInput => {
  return {
    title: product.value.title,
    description: product.value.description,
    price: Number(product.value.price),
    quantity: Number(product.value.quantity),
  } as ProductInput
}
const validateProduct = (): ProductInput | null => {
  errors.value = {}

  const result = productSchema.safeParse(makeValidationData())

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors
    for (const key in fieldErrors) {
      const messages = fieldErrors[key as keyof ProductInput]
      if (messages && messages[0]) {
        errors.value[key as keyof ProductInput] = messages[0]
      }
    }
    return null
  }

  return result.data
}

const validateField = (field: keyof ProductInput) => {
  const result = productSchema.safeParse(makeValidationData())

  errors.value[field] = ''

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors
    const messages = fieldErrors[field]
    if (messages && messages[0]) {
      errors.value[field] = messages[0]
    }
  }
}

const handleSubmit = async () => {
  const parsed = validateProduct()
  if (!parsed) return

  try {
    isSubmitting.value = true

    if (!authStore.token) {
      toastStore.show('You are not authenticated.', 'error')
      return
    }

    if (product.value.image === productImage) {
      await fetchRandomImage()
    }

    const imageUrl = product.value.image

    const response = await fetch('https://temufromtemu-86jb.onrender.com/products/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify({
        title: parsed.title,
        description: parsed.description || undefined,
        price: parsed.price,
        quantity: parsed.quantity,
        image_url: imageUrl,
      }),
    })

    let data
    try {
      data = await response.json()
    } catch (e) {
      toastStore.show('Failed to create product. Please try again later.', 'error')
      return
    }

    if (data && data.failed) {
      const code = data.code as string | undefined

      if (code === 'NOT_AUTHENTICATED') {
        toastStore.show('You are not authenticated.', 'error')
      } else if (code === 'INVALID_DATA') {
        toastStore.show('Invalid product data.', 'error')
      } else if (code === 'BAD_IMAGE_DATA') {
        toastStore.show('Image data is invalid.', 'error')
      } else {
        toastStore.show('Failed to create product. Please try again.', 'error')
      }

      return
    }

    if (!response.ok) {
      toastStore.show('Failed to create product. Please try again later.', 'error')
      return
    }

    const productId = data?.product_id as string | undefined

    toastStore.show('Product has been created successfully.', 'success')

    product.value.title = ''
    product.value.description = ''
    product.value.price = null
    product.value.quantity = null
    product.value.image = productImage

    router.push({ name: 'products' })
  } catch (error) {
    toastStore.show('Unexpected error while creating product.', 'error')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="min-h-svh bg-linear-to-r from-black to-blue-900">
    <div class="min-h-svh flex items-center justify-center px-4 py-8">
      <div
        class="w-full max-w-lg md:max-w-2xl bg-linear-to-r from-black/40 to-blue-900/40 backdrop-blur rounded-2xl shadow-xl p-6 md:p-8 text-white"
      >
        <h1 class="text-3xl font-bold text-center text-blue-700 mb-8">Create new product</h1>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <label for="title" class="block text-sm font-medium mb-2"> Product title * </label>
            <input
              v-model="product.title"
              id="title"
              type="text"
              placeholder="Enter product title"
              @blur="validateField('title')"
              class="w-full border border-gray-300 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p v-if="errors.title" class="text-red-400 text-xs mt-1">
              {{ errors.title }}
            </p>
          </div>

          <div>
            <label for="description" class="block text-sm font-medium mb-2">
              Product description
            </label>
            <textarea
              v-model="product.description"
              id="description"
              rows="4"
              placeholder="Short product description..."
              @blur="validateField('description')"
              class="w-full border border-gray-300 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            ></textarea>
            <p v-if="errors.description" class="text-red-400 text-xs mt-1">
              {{ errors.description }}
            </p>
          </div>

          <div>
            <label for="price" class="block text-sm font-medium mb-2"> Price (€) * </label>
            <input
              v-model.number="product.price"
              id="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              @blur="validateField('price')"
              class="w-full border border-gray-300 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p v-if="errors.price" class="text-red-400 text-xs mt-1">
              {{ errors.price }}
            </p>
          </div>

          <div>
            <label for="quantity" class="block text-sm font-medium mb-2"> Quantity * </label>
            <input
              v-model.number="product.quantity"
              id="quantity"
              type="number"
              min="1"
              placeholder="Enter quantity"
              @blur="validateField('quantity')"
              class="w-full border border-gray-300 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p v-if="errors.quantity" class="text-red-400 text-xs mt-1">
              {{ errors.quantity }}
            </p>
          </div>

          <div class="flex flex-col items-center gap-3">
            <label class="block text-sm font-medium"> Product image </label>
            <img
              :src="product.image"
              alt="Product image"
              class="w-40 h-40 object-cover rounded-lg shadow"
            />
            <button
              type="button"
              @click="fetchRandomImage"
              class="mt-1 bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-slate-700 transition disabled:opacity-60"
              :disabled="isFetchingImage"
            >
              <span v-if="isFetchingImage">Fetching image...</span>
              <span v-else>Fetch random image</span>
            </button>
          </div>

          <div class="text-center">
            <button
              type="submit"
              class="bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
              :disabled="isSubmitting"
            >
              <span v-if="isSubmitting">Saving product...</span>
              <span v-else>Create new product</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
