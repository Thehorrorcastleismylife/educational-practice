<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchAdminStats } from '@/services/fakeApi'
import { formatPrice } from '@/services/catalogData'

const stats = ref(null)
const isLoading = ref(true)
const loadError = ref('')

const statCards = computed(() => {
  if (!stats.value) return []

  return [
    {
      key: 'new',
      label: 'Новые заказы',
      value: stats.value.new,
      tone: 'brand',
      hint: 'Ожидают обработки',
      to: { name: 'admin-orders', query: { status: 'new' } },
    },
    {
      key: 'in-progress',
      label: 'В работе',
      value: stats.value.inProgress,
      tone: 'warning',
      hint: 'Собираются и доставляются',
      to: { name: 'admin-orders', query: { status: 'processing' } },
    },
    {
      key: 'delivered',
      label: 'Доставлено',
      value: stats.value.delivered,
      tone: 'success',
      hint: 'Заказы получены',
      to: { name: 'admin-orders', query: { status: 'delivered' } },
    },
    {
      key: 'cancelled',
      label: 'Отменено',
      value: stats.value.cancelled,
      tone: 'danger',
      hint: 'Отменённые заказы',
      to: { name: 'admin-orders', query: { status: 'cancelled' } },
    },
  ]
})

async function loadStats() {
  isLoading.value = true
  loadError.value = ''

  try {
    const response = await fetchAdminStats()
    stats.value = response.stats
  } catch {
    loadError.value = 'Не удалось загрузить сводку. Попробуйте ещё раз.'
  } finally {
    isLoading.value = false
  }
}

onMounted(loadStats)
</script>

<template>
  <div class="admin-dashboard">
    <section class="admin-panel">
      <div class="admin-panel__head">
        <div>
          <p class="admin-panel__eyebrow">Сводка</p>
          <h1 class="admin-panel__title">Панель администратора</h1>
          <p class="admin-panel__subtitle">
            Ключевые показатели заказов и быстрые переходы к разделам
          </p>
        </div>
        <button type="button" class="admin-panel__refresh" :disabled="isLoading" @click="loadStats">
          Обновить
        </button>
      </div>

      <div v-if="isLoading" class="admin-stats" aria-label="Загружаем статистику">
        <div v-for="n in 4" :key="n" class="admin-stat admin-stat--skeleton">
          <span class="admin-stat__skeleton-line"></span>
          <span class="admin-stat__skeleton-value"></span>
          <span class="admin-stat__skeleton-line admin-stat__skeleton-line--short"></span>
        </div>
      </div>

      <div v-else-if="loadError" class="admin-error" role="alert">
        <div class="admin-error__icon" aria-hidden="true">!</div>
        <h2 class="admin-error__title">Сводка недоступна</h2>
        <p class="admin-error__text">{{ loadError }}</p>
        <button type="button" class="primary-button admin-error__button" @click="loadStats">
          Повторить
        </button>
      </div>

      <template v-else-if="stats">
        <div class="admin-stats">
          <RouterLink
            v-for="card in statCards"
            :key="card.key"
            class="admin-stat"
            :class="`admin-stat--${card.tone}`"
            :to="card.to"
          >
            <span class="admin-stat__label">{{ card.label }}</span>
            <strong class="admin-stat__value">{{ card.value }}</strong>
            <span class="admin-stat__hint">{{ card.hint }}</span>
          </RouterLink>
        </div>

        <div class="admin-summary">
          <div class="admin-summary__card">
            <span class="admin-summary__label">Всего заказов</span>
            <strong class="admin-summary__value">{{ stats.total }}</strong>
          </div>
          <div class="admin-summary__card">
            <span class="admin-summary__label">Сумма активных заказов</span>
            <strong class="admin-summary__value">{{ formatPrice(stats.revenue) }}</strong>
          </div>
        </div>
      </template>
    </section>

    <section class="admin-links" aria-label="Быстрые переходы">
      <RouterLink class="admin-link-card" :to="{ name: 'admin-orders' }">
        <span class="admin-link-card__icon" aria-hidden="true">≡</span>
        <span class="admin-link-card__body">
          <strong>Управление заказами</strong>
          <span>Все заказы, фильтр по статусу, назначение курьера и отмена</span>
        </span>
        <span class="admin-link-card__arrow" aria-hidden="true">→</span>
      </RouterLink>

      <RouterLink class="admin-link-card" :to="{ name: 'admin-products' }">
        <span class="admin-link-card__icon" aria-hidden="true">▦</span>
        <span class="admin-link-card__body">
          <strong>Управление товарами</strong>
          <span>Список товаров, поиск, добавление, редактирование и удаление</span>
        </span>
        <span class="admin-link-card__arrow" aria-hidden="true">→</span>
      </RouterLink>
    </section>
  </div>
</template>

<style scoped>
.admin-dashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.admin-panel {
  padding: 26px 24px 24px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.admin-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.admin-panel__eyebrow {
  margin: 0 0 5px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.admin-panel__title {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(25px, 2.4vw, 34px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.045em;
}

.admin-panel__subtitle {
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.admin-panel__refresh {
  flex: none;
  min-height: 42px;
  padding: 0 16px;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 13px;
  transition: background-color 0.18s ease;
}

.admin-panel__refresh:hover:not(:disabled) {
  background: var(--color-control-hover);
}

.admin-panel__refresh:disabled {
  cursor: wait;
  opacity: 0.6;
}

.admin-panel__refresh:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 22px;
}

.admin-stat {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 17px 16px;
  text-decoration: none;
  background: #f7f7f8;
  border: 1.5px solid transparent;
  border-radius: 19px;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.admin-stat:hover {
  box-shadow: 0 10px 24px rgba(31, 32, 36, 0.08);
  transform: translateY(-2px);
}

.admin-stat:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-stat--brand {
  background: rgba(255, 59, 92, 0.08);
  border-color: rgba(255, 59, 92, 0.16);
}

.admin-stat--warning {
  background: rgba(255, 170, 0, 0.1);
  border-color: rgba(255, 170, 0, 0.18);
}

.admin-stat--success {
  background: rgba(31, 157, 99, 0.09);
  border-color: rgba(31, 157, 99, 0.16);
}

.admin-stat--danger {
  background: rgba(192, 38, 72, 0.08);
  border-color: rgba(192, 38, 72, 0.15);
}

.admin-stat__label {
  color: #5f626a;
  font-size: 12px;
  font-weight: 700;
}

.admin-stat__value {
  color: var(--color-text);
  font-size: 34px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.04em;
}

.admin-stat__hint {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 600;
}

.admin-stat--skeleton {
  min-height: 125px;
}

.admin-stat__skeleton-line,
.admin-stat__skeleton-value {
  background: linear-gradient(90deg, #ededf0 25%, #e1e1e5 37%, #ededf0 63%);
  background-size: 400% 100%;
  border-radius: 8px;
  animation: admin-shimmer 1.3s ease infinite;
}

.admin-stat__skeleton-line {
  width: 65%;
  height: 12px;
}

.admin-stat__skeleton-line--short {
  width: 45%;
}

.admin-stat__skeleton-value {
  width: 42%;
  height: 34px;
}

@keyframes admin-shimmer {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

.admin-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.admin-summary__card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: var(--color-control);
  border-radius: 16px;
}

.admin-summary__label {
  color: #5f626a;
  font-size: 13px;
  font-weight: 600;
}

.admin-summary__value {
  color: var(--color-text);
  font-size: 20px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.admin-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 38px 16px 16px;
  text-align: center;
}

.admin-error__icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  color: var(--color-brand);
  font-size: 25px;
  font-weight: 900;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.admin-error__title {
  margin: 14px 0 0;
  font-size: 21px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.admin-error__text {
  margin: 7px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
}

.admin-error__button {
  margin-top: 16px;
  min-height: 46px;
  padding: 0 20px;
  border-radius: 13px;
}

.admin-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.admin-link-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  text-decoration: none;
  background: var(--color-surface);
  border-radius: 22px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.admin-link-card:hover {
  box-shadow: 0 10px 26px rgba(31, 32, 36, 0.09);
  transform: translateY(-2px);
}

.admin-link-card:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-link-card__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
  height: 48px;
  color: var(--color-brand);
  font-size: 21px;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 15px;
}

.admin-link-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.admin-link-card__body strong {
  color: var(--color-text);
  font-size: 16px;
  font-weight: 800;
}

.admin-link-card__body span {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
}

.admin-link-card__arrow {
  flex: none;
  color: var(--color-brand);
  font-size: 20px;
  font-weight: 700;
}

@media (max-width: 1020px) {
  .admin-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .admin-links {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 600px) {
  .admin-panel {
    padding: 18px 16px;
    border-radius: 22px;
  }

  .admin-panel__head {
    flex-wrap: wrap;
  }

  .admin-stats {
    gap: 10px;
  }

  .admin-stat {
    padding: 14px 13px;
    border-radius: 16px;
  }

  .admin-stat__value {
    font-size: 28px;
  }

  .admin-summary {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
