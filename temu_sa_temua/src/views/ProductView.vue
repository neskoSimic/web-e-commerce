<script setup lang="ts">
import ProductCardComponent from '@/components/ProductCardComponent.vue'
import { ref } from 'vue'
import productImage from '../assets/proizvod.webp'

const product = ref({
  name: 'Solje za kafu',
  description: '',
  price: 5,
  quantity: 1,
  image: productImage, // https://via.placeholder.com/150
})
</script>
<template>
  <section
    class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-center px-4 py-20"
  >
    <div class="w-full max-w-md">
      <h2 class="text-3xl font-bold mb-8 text-center">Detalji proizvoda</h2>

      <div class="bg-slate-800/60 rounded-2xl shadow-xl ring-1 ring-white/10 p-6">
        <ProductCardComponent :product="product" />
      </div>
    </div>
  </section>
</template>
