<script setup>
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <div class="home-view">
    <AppHeader />
    <main class="home-view__content">
      <h1 class="visually-hidden">Вкусность Маркет — доставка продуктов</h1>
    </main>
  </div>
</template>

<style scoped>
.home-view {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-background);
}

.home-view__content {
  flex: 1;
}
</style>
