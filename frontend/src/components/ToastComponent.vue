<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useToastStore } from '../stores/toast'

const toastStore = useToastStore()
const { visible, message, type } = storeToRefs(toastStore)

const typeClasses: Record<string, string> = {
  success: 'bg-green-600',
  error: 'bg-red-600',
  info: 'bg-slate-700',
}
</script>

<template>
  <transition name="fade">
    <div
      v-if="visible"
      class="fixed bottom-4 right-4 text-white px-4 py-3 rounded-lg shadow-lg text-sm flex items-center gap-2 z-50"
      :class="typeClasses[type]"
    >
      <span>{{ message }}</span>
    </div>
  </transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
