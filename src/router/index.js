import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ProfileView from '@/views/ProfileView.vue'
import CourierOrdersView from '@/views/CourierOrdersView.vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminDashboardView from '@/views/admin/AdminDashboardView.vue'
import AdminOrdersView from '@/views/admin/AdminOrdersView.vue'
import AdminProductsView from '@/views/admin/AdminProductsView.vue'
import ForbiddenView from '@/views/system/ForbiddenView.vue'
import NotFoundView from '@/views/system/NotFoundView.vue'
import { useShopStore } from '@/composables/useShopStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true },
    },
    {
      path: '/courier',
      name: 'courier-orders',
      alias: '/orders',
      component: CourierOrdersView,
    },
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: AdminDashboardView,
        },
        {
          path: 'orders',
          name: 'admin-orders',
          component: AdminOrdersView,
        },
        {
          path: 'products',
          name: 'admin-products',
          component: AdminProductsView,
        },
      ],
    },
    {
      path: '/403',
      name: 'forbidden',
      component: ForbiddenView,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const { isAuthorized } = useShopStore()

  if (to.meta.requiresAuth && !isAuthorized.value) {
    return {
      name: 'home',
      query: { auth: '1' },
    }
  }

  return true
})

export default router
