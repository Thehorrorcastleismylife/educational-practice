<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import HomeView from '@/views/HomeView.vue'
import CourierOrdersView from '@/views/CourierOrdersView.vue'

function resolveRoute() {
  const hashRoute = window.location.hash.replace(/^#/, '')
  if (hashRoute) return hashRoute

  const path = window.location.pathname.replace(/\/+$/, '')
  if (path.endsWith('/courier')) return '/courier'
  if (path.endsWith('/orders')) return '/orders'
  return '/'
}

const route = ref(resolveRoute())

const isCourierPage = computed(() => route.value === '/courier' || route.value === '/orders')

function handleRouteChange() {
  route.value = resolveRoute()
}

onMounted(() => {
  window.addEventListener('hashchange', handleRouteChange)
  window.addEventListener('popstate', handleRouteChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', handleRouteChange)
  window.removeEventListener('popstate', handleRouteChange)
})
</script>

<template>
  <CourierOrdersView v-if="isCourierPage" />
  <HomeView v-else />
</template>
