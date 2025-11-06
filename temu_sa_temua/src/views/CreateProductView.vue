<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import productImage from '../assets/proizvod.webp'

const product = ref({
  name: '',
  description: '',
  price: 0,
  quantity: 1,
  image: productImage, // https://via.placeholder.com/150
})
const router = useRouter()

function ispisalertOtvoriProizvod() {
  alert(`✅ Proizvod "${product.value.name}" uspješno kreiran!`)
  console.log('Kreirani proizvod:', product.value)

  router.push({
    name: 'product-details',
  })

  product.value = {
    name: '',
    description: '',
    price: 0,
    quantity: 1,
    image: productImage,
  }
}
</script>

<template>
  <section class="min-h-[100svh] bg-gradient-to-r from-black to-blue-900">
    <div
      class="min-h-[100svh] flex items-center justify-center px-4 py-8"
    >
      <div class="w-full max-w-lg md:max-w-2xl bg-gradient-to-r from-black/40 to-blue-900/40

                backdrop-blur rounded-2xl shadow-xl p-6 md:p-8 text-white">
      <h1 class="text-3xl font-bold text-center text-blue-700 mb-8">Kreiraj novi proizvod</h1>

      <form @submit.prevent="ispisalertOtvoriProizvod" class="space-y-6">
        <div>
          <label for="name" class="block text-gray-700 font-medium mb-2"> Naziv proizvoda </label>
          <input
            v-model="product.name"
            id="name"
            type="text"
            required
            placeholder="Unesite naziv proizvoda"
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div>
          <label for="description" class="block text-gray-700 font-medium mb-2">
            Opis proizvoda
          </label>
          <textarea
            v-model="product.description"
            id="description"
            rows="4"
            placeholder="Kratak opis proizvoda..."
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
          ></textarea>
        </div>

        <div>
          <label for="price" class="block text-gray-700 font-medium mb-2"> Cijena (€) </label>
          <input
            v-model.number="product.price"
            id="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            required
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div>
          <label for="quantity" class="block text-gray-700 font-medium mb-2"> Količina </label>
          <input
            v-model.number="product.quantity"
            id="quantity"
            type="number"
            min="1"
            placeholder="Unesi količinu"
            required
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div class="flex flex-col items-center">
          <label class="block text-gray-700 font-medium mb-2"> Slika proizvoda </label>
          <img :src="product.image" alt="" class="w-40 h-40 object-cover rounded-lg shadow mb-3" />
          <p class="text-sm text-gray-500">(Za sada postavljena samo jedna slika za test)</p>
        </div>

        <div class="text-center">
          <button
            type="submit"
            class="bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Create new product
          </button>
        </div>
      </form>
      </div>
    </div>
  </section>
</template>
