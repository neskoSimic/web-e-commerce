<script setup lang="ts">
interface Product {
  name: string
  description: string
  price: number
  quantity: number
  image: string
}
const { product } = defineProps<{
  product: Product
}>()
</script>

<template>
  <div v-if="product" class="flex flex-col items-center text-white gap-4">
    <img
      :src="product.image"
      alt=""
      class="w-48 h-48 object-cover rounded-lg ring-1 ring-white/20 shadow-lg"
    />

    <h3 class="text-xl font-semibold text-white text-center">
      {{ product.name }}
    </h3>

    <p class="text-sm text-slate-300 text-center px-4">
      {{ product.description }}
    </p>

    <p class="text-lg font-medium text-blue-400">{{ product.price }} €</p>
  </div>
</template>
