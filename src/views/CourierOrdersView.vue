<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import OrderCard from '@/components/courier/OrderCard.vue'
import {
  completeCourierOrder,
  fetchCourierOrders,
  startCourierOrder,
  takeCourierOrder,
} from '@/services/fakeApi'

const courier = ref(null)
const orders = ref([])
const isLoading = ref(true)
const loadError = ref('')
const actionError = ref('')
const pendingOrderId = ref('')

const availableOrders = computed(() =>
  orders.value.filter((order) => order.status === 'available'),
)

const activeOrders = computed(() =>
  orders.value.filter((order) => ['assigned', 'in_progress'].includes(order.status)),
)

const deliveredOrders = computed(() =>
  orders.value.filter((order) => order.status === 'delivered'),
)

const inProgressCount = computed(
  () => orders.value.filter((order) => order.status === 'in_progress').length,
)

async function loadOrders() {
  isLoading.value = true
  loadError.value = ''

  try {
    const response = await fetchCourierOrders()
    courier.value = response.courier
    orders.value = response.orders.map((order) => ({ ...order }))
  } catch {
    loadError.value = 'Не удалось загрузить смену. Попробуйте обновить страницу.'
  } finally {
    isLoading.value = false
  }
}

function updateOrder(orderId, nextOrder) {
  const index = orders.value.findIndex((order) => order.id === orderId)
  if (index === -1) return

  orders.value[index] = nextOrder ? { ...nextOrder } : { ...orders.value[index] }
}

async function runAction(order, action) {
  if (pendingOrderId.value) return

  pendingOrderId.value = order.id
  actionError.value = ''

  try {
    let response
    if (action === 'take') response = await takeCourierOrder(order.id)
    else if (action === 'start') response = await startCourierOrder(order.id)
    else response = await completeCourierOrder(order.id)

    updateOrder(order.id, response.order)
  } catch {
    actionError.value = 'Не удалось обновить статус заказа. Попробуйте ещё раз.'
  } finally {
    pendingOrderId.value = ''
  }
}

onMounted(loadOrders)
</script>

<template>
  <div class="courier-page">
    <div class="courier-shell">
      <header class="courier-header">
        <div class="courier-topbar">
          <RouterLink class="courier-logo" to="/" aria-label="Вкусность Маркет — на главную">
            Вкусность маркет
          </RouterLink>
          <span class="courier-topbar__badge">Панель курьера</span>
        </div>

        <section v-if="courier" class="courier-profile" aria-label="Информация о курьере">
          <div class="courier-profile__person">
            <div class="courier-profile__avatar" aria-hidden="true">{{ courier.initials }}</div>
            <div class="courier-profile__info">
              <span class="courier-profile__eyebrow">Курьер на смене</span>
              <h1 class="courier-profile__name">{{ courier.name }}</h1>
              <div class="courier-profile__meta">
                <span class="courier-profile__meta-item">{{ courier.phone }}</span>
                <span class="courier-profile__meta-item">{{ courier.transport }}</span>
                <span class="courier-profile__meta-item">Рейтинг {{ courier.rating }}</span>
                <span class="courier-profile__meta-item">{{ courier.zone }}</span>
              </div>
            </div>
          </div>

          <div class="courier-profile__stats">
            <div class="courier-stat">
              <span class="courier-stat__label">Доставлено сегодня</span>
              <strong class="courier-stat__value">{{ courier.completedToday }}</strong>
            </div>
            <div class="courier-stat">
              <span class="courier-stat__label">В работе</span>
              <strong class="courier-stat__value">{{ inProgressCount }}</strong>
            </div>
            <div class="courier-stat">
              <span class="courier-stat__label">Активные заказы</span>
              <strong class="courier-stat__value">{{ activeOrders.length }}</strong>
            </div>
            <div class="courier-stat">
              <span class="courier-stat__label">Смена</span>
              <strong class="courier-stat__value courier-stat__value--small">
                {{ courier.shift }}
              </strong>
            </div>
          </div>
        </section>
      </header>

      <div v-if="isLoading" class="courier-loading">
        <span class="courier-loading__spinner" aria-hidden="true"></span>
        <span>Загружаем смену…</span>
      </div>

      <div v-else-if="loadError" class="courier-error" role="alert">
        <div class="courier-error__icon" aria-hidden="true">!</div>
        <h1 class="courier-error__title">Смена недоступна</h1>
        <p class="courier-error__text">{{ loadError }}</p>
        <button type="button" class="primary-button courier-error__button" @click="loadOrders">
          Повторить загрузку
        </button>
      </div>

      <template v-else>
        <p v-if="actionError" class="courier-alert" role="alert">{{ actionError }}</p>

        <section class="orders-section" aria-labelledby="active-orders-title">
          <div class="orders-section__head">
            <div class="orders-section__heading">
              <h2 id="active-orders-title" class="orders-section__title">Активные заказы</h2>
              <p class="orders-section__subtitle">
                Назначенные заказы: возьмите в работу, затем подтвердите доставку
              </p>
            </div>
            <span class="orders-section__count">{{ activeOrders.length }}</span>
          </div>

          <div v-if="activeOrders.length > 0" class="orders-grid">
            <OrderCard
              v-for="order in activeOrders"
              :key="order.id"
              :order="order"
              :pending="pendingOrderId === order.id"
              @start="runAction($event, 'start')"
              @complete="runAction($event, 'complete')"
            />
          </div>
          <p v-else class="orders-empty">
            Активных заказов пока нет. Возьмите подходящий заказ из доступных ниже.
          </p>
        </section>

        <section class="orders-section" aria-labelledby="available-orders-title">
          <div class="orders-section__head">
            <div class="orders-section__heading">
              <h2 id="available-orders-title" class="orders-section__title">
                Доступные заказы
              </h2>
              <p class="orders-section__subtitle">Свободные заказы рядом с вами</p>
            </div>
            <span class="orders-section__count">{{ availableOrders.length }}</span>
          </div>

          <div v-if="availableOrders.length > 0" class="orders-grid">
            <OrderCard
              v-for="order in availableOrders"
              :key="order.id"
              :order="order"
              :pending="pendingOrderId === order.id"
              @take="runAction($event, 'take')"
            />
          </div>
          <p v-else class="orders-empty">
            Свободных заказов пока нет — загляните чуть позже.
          </p>
        </section>

        <section
          v-if="deliveredOrders.length > 0"
          class="orders-section"
          aria-labelledby="delivered-orders-title"
        >
          <div class="orders-section__head">
            <div class="orders-section__heading">
              <h2 id="delivered-orders-title" class="orders-section__title">Доставленные</h2>
              <p class="orders-section__subtitle">Заказы, завершённые сегодня</p>
            </div>
            <span class="orders-section__count">{{ deliveredOrders.length }}</span>
          </div>

          <div class="orders-grid">
            <OrderCard
              v-for="order in deliveredOrders"
              :key="order.id"
              :order="order"
            />
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.courier-page {
  min-height: 100vh;
  padding: 12px 24px 48px;
  background: var(--color-background);
}

.courier-shell {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

.courier-header {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.courier-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 72px;
  padding: 0 26px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.courier-logo {
  color: var(--color-brand);
  font-size: clamp(23px, 2vw, 30px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.06em;
  text-decoration: none;
  white-space: nowrap;
  border-radius: 10px;
  transition:
    opacity 0.18s ease,
    transform 0.15s ease;
}

.courier-logo:hover {
  opacity: 0.88;
}

.courier-logo:active {
  transform: scale(0.985);
}

.courier-logo:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 6px;
}

.courier-topbar__badge {
  padding: 8px 14px;
  color: #5d6068;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  background: var(--color-control);
  border-radius: 99px;
}

.courier-profile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 26px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.courier-profile__person {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.courier-profile__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 68px;
  height: 68px;
  color: var(--color-brand);
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: rgba(255, 59, 92, 0.1);
  border-radius: 50%;
}

.courier-profile__info {
  min-width: 0;
}

.courier-profile__eyebrow {
  display: block;
  margin-bottom: 4px;
  color: var(--color-brand);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.courier-profile__name {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(24px, 2vw, 30px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.04em;
}

.courier-profile__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.courier-profile__meta-item {
  padding: 5px 10px;
  color: #62656d;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  background: var(--color-control);
  border-radius: 9px;
}

.courier-profile__stats {
  display: grid;
  flex: none;
  grid-template-columns: repeat(4, minmax(108px, 1fr));
  gap: 10px;
}

.courier-stat {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 12px 14px;
  background: #f7f7f8;
  border-radius: 15px;
}

.courier-stat__label {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.25;
}

.courier-stat__value {
  color: var(--color-text);
  font-size: 24px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
}

.courier-stat__value--small {
  font-size: 15px;
  line-height: 1.35;
}

.courier-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 220px;
  color: var(--color-muted);
  font-size: 15px;
  font-weight: 600;
  background: var(--color-surface);
  border-radius: 26px;
}

.courier-loading__spinner {
  width: 20px;
  height: 20px;
  border: 2.5px solid #e6e6e9;
  border-top-color: var(--color-brand);
  border-radius: 50%;
  animation: courier-spin 0.8s linear infinite;
}

@keyframes courier-spin {
  to {
    transform: rotate(360deg);
  }
}

.courier-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 44px 20px;
  text-align: center;
  background: var(--color-surface);
  border-radius: 26px;
}

.courier-error__icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  color: var(--color-brand);
  font-size: 28px;
  font-weight: 900;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.courier-error__title {
  margin: 16px 0 0;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: -0.035em;
}

.courier-error__text {
  max-width: 380px;
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}

.courier-error__button {
  margin-top: 18px;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 14px;
}

.courier-alert {
  margin: 0;
  padding: 12px 16px;
  color: #c02648;
  font-size: 14px;
  font-weight: 600;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 16px;
}

.orders-section {
  padding: 22px 24px 24px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.orders-section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.orders-section__heading {
  min-width: 0;
}

.orders-section__title {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(22px, 2vw, 28px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.orders-section__subtitle {
  margin: 6px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 600;
}

.orders-section__count {
  display: grid;
  flex: none;
  place-items: center;
  min-width: 38px;
  height: 38px;
  padding: 0 12px;
  color: var(--color-brand);
  font-size: 15px;
  font-weight: 800;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 12px;
}

.orders-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.orders-empty {
  padding: 24px 18px;
  margin: 16px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
  text-align: center;
  background: #f7f7f8;
  border-radius: 16px;
}

@media (max-width: 1180px) {
  .courier-profile {
    align-items: stretch;
    flex-direction: column;
  }

  .courier-profile__stats {
    width: 100%;
  }
}

@media (max-width: 900px) {
  .orders-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .courier-page {
    padding: 8px 12px 28px;
  }

  .courier-topbar {
    min-height: 60px;
    padding: 0 16px;
    border-radius: 22px;
  }

  .courier-topbar__badge {
    padding: 6px 11px;
    font-size: 12px;
  }

  .courier-profile {
    padding: 18px 16px;
    border-radius: 22px;
  }

  .courier-profile__avatar {
    width: 56px;
    height: 56px;
    font-size: 19px;
  }

  .courier-profile__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .courier-stat {
    padding: 10px 12px;
  }

  .courier-stat__value {
    font-size: 21px;
  }

  .orders-section {
    padding: 16px 14px 18px;
    border-radius: 22px;
  }

  .courier-loading,
  .courier-error {
    border-radius: 22px;
  }
}

@media (max-width: 420px) {
  .courier-logo {
    font-size: 21px;
  }

  .courier-topbar {
    gap: 10px;
    padding: 0 12px;
  }

  .courier-profile__person {
    align-items: flex-start;
  }
}
</style>
