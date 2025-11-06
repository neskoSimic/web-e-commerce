import { createRouter, createWebHistory } from 'vue-router'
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
      component: () => import('../views/RegisterView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/create-product',
      name: 'create-product',
      component: () => import('../views/CreateProductView.vue'),
    },
    {
      path: '/products',
      name: 'products',
      component: () => import('../views/ProductsView.vue'),
    },
    {
      path: '/product',
      name: 'product-details',
      component: () => import('../views/ProductView.vue'),
      props: true,
    },
    {
      path: '/profile',
      name: 'my-profile',
      component: () => import('../views/MyProfileView.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
