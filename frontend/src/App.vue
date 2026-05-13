<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import ToastComponent from './components/ToastComponent.vue'
</script>

<template>
  <header>
    <NavBar />
  </header>
  <main>
    <RouterView />
  </main>
  <ToastComponent />
</template>
