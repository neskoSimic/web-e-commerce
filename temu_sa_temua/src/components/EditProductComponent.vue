<script setup lang="ts">
import { useToastStore } from '@/stores/toast'
import { productSchema } from '@/validation'
import { reactive, ref } from 'vue'
import { z } from 'zod'

const toastStore = useToastStore()

type ProductSchemaType = z.infer<typeof productSchema>
type ProductField = keyof ProductSchemaType
type EditFormModel = ProductSchemaType & { image_url: string }

const props = defineProps<{
  product: {
    title: string
    description?: string
    price: number
    quantity: number
    image_url: string
  }
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save', payload: EditFormModel): void
  (e: 'image-change', url: string): void
}>()

const form = ref<EditFormModel>({
  title: props.product.title,
  description: props.product.description ?? '',
  price: props.product.price,
  quantity: props.product.quantity,
  image_url: props.product.image_url,
})

const errors = reactive({
  title: null as string | null,
  description: null as string | null,
  price: null as string | null,
  quantity: null as string | null,
}) as Record<ProductField, string | null>

const editError = ref('')
const isFetchingImageEdit = ref(false)

function validateField(field: ProductField) {
  const fieldSchema = productSchema.shape[field]
  const value = form.value[field]
  const result = (fieldSchema as z.ZodTypeAny).safeParse(value)

  if (!result.success) {
    const firstIssue = result.error.issues[0]
    errors[field] = firstIssue?.message ?? 'Invalid value'
  } else {
    errors[field] = null
  }
}

function validateForm(): boolean {
  ;(Object.keys(errors) as ProductField[]).forEach((field) => {
    errors[field] = null
  })

  const payload: ProductSchemaType = {
    title: form.value.title,
    description: form.value.description,
    price: form.value.price,
    quantity: form.value.quantity,
  }

  const result = productSchema.safeParse(payload)

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as ProductField
      if (field && !errors[field]) {
        errors[field] = issue.message
      }
    }
    return false
  }

  return true
}

async function fetchRandomImageForEdit() {
  try {
    isFetchingImageEdit.value = true
    editError.value = ''

    const response = await fetch('https://picsum.photos/400/400')

    if (!response.ok) {
      toastStore.show('Failed to fetch image. Please try again.', 'error')
      return
    }

    form.value.image_url = response.url
    emit('image-change', form.value.image_url)
    toastStore.show('New image fetched successfully.', 'success')
  } catch (error) {
    editError.value = 'Failed to fetch image. Please try again.'
    toastStore.show('Failed to fetch image. Please try again.', 'error')
  } finally {
    isFetchingImageEdit.value = false
  }
}

function onCancel() {
  emit('cancel')
}

function onSave() {
  if (!validateForm()) {
    toastStore.show('Please fix errors in the form.', 'error')
    return
  }
  emit('save', form.value)
}
</script>
<template>
  <div>
    <h1 class="text-2xl md:text-3xl font-bold text-white">Edit product</h1>

    <div class="flex flex-col gap-3 text-sm mt-2">
      <div>
        <label class="block text-xs uppercase tracking-wide text-slate-400 mb-1"> Title </label>
        <input
          v-model="form.title"
          @input="validateField('title')"
          type="text"
          class="w-full border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p v-if="errors.title" class="text-red-400 text-xs mt-1">
          {{ errors.title }}
        </p>
      </div>

      <div>
        <label class="block text-xs uppercase tracking-wide text-slate-400 mb-1">
          Description
        </label>
        <textarea
          v-model="form.description"
          @input="validateField('description')"
          rows="3"
          class="w-full border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        ></textarea>
        <p v-if="errors.description" class="text-red-400 text-xs mt-1">
          {{ errors.description }}
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs uppercase tracking-wide text-slate-400 mb-1">
            Price (€)
          </label>
          <input
            v-model.number="form.price"
            @input="validateField('price')"
            type="number"
            min="0"
            step="0.01"
            class="w-full border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p v-if="errors.price" class="text-red-400 text-xs mt-1">
            {{ errors.price }}
          </p>
        </div>

        <div>
          <label class="block text-xs uppercase tracking-wide text-slate-400 mb-1">
            Quantity
          </label>
          <input
            v-model.number="form.quantity"
            @input="validateField('quantity')"
            type="number"
            min="0"
            class="w-full border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p v-if="errors.quantity" class="text-red-400 text-xs mt-1">
            {{ errors.quantity }}
          </p>
        </div>
      </div>

      <div>
        <label class="block text-xs uppercase tracking-wide text-slate-400 mb-1">
          Product image
        </label>

        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="fetchRandomImageForEdit"
            :disabled="isFetchingImageEdit || isSaving"
            class="px-4 py-2 rounded-full text-xs md:text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow"
          >
            <span v-if="isFetchingImageEdit">Fetching...</span>
            <span v-else>Fetch random image</span>
          </button>
        </div>
      </div>

      <p v-if="editError" class="text-red-400 text-xs mt-1">
        {{ editError }}
      </p>

      <div class="flex justify-end gap-2 mt-4">
        <button
          type="button"
          class="px-4 py-2 rounded-full text-xs md:text-sm border border-slate-500 hover:bg-slate-700/40"
          @click="onCancel"
          :disabled="isSaving"
        >
          Cancel edit
        </button>
        <button
          type="button"
          class="px-4 py-2 rounded-full text-xs md:text-sm bg-emerald-500 hover:bg-emerald-600 text-black font-semibold disabled:opacity-50"
          @click="onSave"
          :disabled="isSaving"
        >
          {{ isSaving ? 'Saving...' : 'Save changes' }}
        </button>
      </div>
    </div>
  </div>
</template>
