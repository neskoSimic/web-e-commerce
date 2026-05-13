import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/register',
      name: 'register',
      meta: { guestOnly: true },
      component: () => import('../views/RegisterView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      meta: { guestOnly: true },
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/create-product',
      name: 'create-product',
      meta: { requiresAuth: true },
      component: () => import('../views/CreateProductView.vue'),
    },
    {
      path: '/products',
      name: 'products',

      component: () => import('../views/ProductsView.vue'),
    },
    {
      path: '/product/:id',
      name: 'product-details',
      component: () => import('../views/ProductView.vue'),
    },
    {
      path: '/profile',
      name: 'my-profile',
      meta: { requiresAuth: true },
      component: () => import('../views/MyProfileView.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    next({ name: 'home' })
    return
  }

  next()
})
export default router
