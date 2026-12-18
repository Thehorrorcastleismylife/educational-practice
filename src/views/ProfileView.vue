<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import backArrowIcon from '@/assets/images/other/profile-back-arrow.png'
import OrderDetailsModal from '@/components/modals/OrderDetailsModal.vue'
import { useShopStore } from '@/composables/useShopStore'
import { formatPrice } from '@/services/catalogData'
import {
  ORDER_STATUS_OPTIONS,
  getOrderStatusLabel,
  getOrderStatusTone,
} from '@/constants/orderStatuses'

const { state, fetchUserProfile, clearSession } = useShopStore()
const router = useRouter()

const user = ref(null)
const isLoading = ref(true)
const loadError = ref('')
const statusFilter = ref('all')
const activeOrder = ref(null)

const orders = computed(() => user.value?.orders ?? [])

const statusCounts = computed(() => {
  const counts = { all: orders.value.length }

  for (const option of ORDER_STATUS_OPTIONS) {
    counts[option.value] = orders.value.filter((order) => order.status === option.value).length
  }

  return counts
})

const filterOptions = computed(() => [
  { value: 'all', label: 'Все', count: statusCounts.value.all },
  ...ORDER_STATUS_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    count: statusCounts.value[option.value] ?? 0,
  })),
])

const filteredOrders = computed(() => {
  if (statusFilter.value === 'all') return orders.value
  return orders.value.filter((order) => order.status === statusFilter.value)
})

const initials = computed(() => {
  const name = user.value?.name?.trim()
  if (!name) return 'ВМ'

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
})

const ordersCountLabel = computed(() => {
  const count = orders.value.length
  return `${count} ${pluralize(count, ['заказ', 'заказа', 'заказов'])}`
})

function pluralize(count, forms) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

async function loadProfile() {
  isLoading.value = true
  loadError.value = ''

  try {
    user.value = await fetchUserProfile({ force: true })
  } catch {
    loadError.value = 'Не удалось загрузить профиль. Попробуйте обновить страницу.'
  } finally {
    isLoading.value = false
  }
}

function openOrder(order) {
  activeOrder.value = order
}

function closeOrder() {
  activeOrder.value = null
}

function logout() {
  clearSession()
  router.push({ name: 'home' })
}

onMounted(loadProfile)
</script>

<template>
  <main class="profile-view">
    <RouterLink
      class="profile-view__back"
      to="/"
      aria-label="Вернуться на главную страницу"
      title="Вернуться на главную"
    >
      <img :src="backArrowIcon" class="profile-view__back-icon" alt="" aria-hidden="true" />
    </RouterLink>

    <section class="profile-card" aria-label="Профиль пользователя">
      <div v-if="isLoading" class="profile-loading" aria-label="Загружаем профиль">
        <div class="profile-loading__head">
          <span class="profile-loading__avatar"></span>
          <div class="profile-loading__lines">
            <span class="profile-loading__line profile-loading__line--small"></span>
            <span class="profile-loading__line profile-loading__line--title"></span>
            <span class="profile-loading__line profile-loading__line--phone"></span>
          </div>
        </div>
        <span class="profile-loading__line profile-loading__line--section"></span>
        <span class="profile-loading__block"></span>
        <span class="profile-loading__block"></span>
      </div>

      <div v-else-if="loadError" class="profile-error" role="alert">
        <div class="profile-error__icon" aria-hidden="true">!</div>
        <h1 class="profile-error__title">Профиль недоступен</h1>
        <p class="profile-error__text">{{ loadError }}</p>
        <button type="button" class="primary-button profile-error__retry" @click="loadProfile">
          Повторить
        </button>
      </div>

      <template v-else-if="user">
        <header class="profile-head">
          <div class="profile-head__avatar" aria-hidden="true">{{ initials }}</div>
          <div class="profile-head__body">
            <p class="profile-head__eyebrow">Личный кабинет</p>
            <h1 class="profile-head__name">{{ user.name }}</h1>
            <p class="profile-head__email">{{ user.email }}</p>
            <div class="profile-head__phone">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M7.1 3.8 9 3.2c.5-.2 1.1.1 1.3.6l1.2 3c.2.5 0 1-.4 1.3L9.6 9.2a13.7 13.7 0 0 0 5.2 5.2l1.1-1.5c.3-.4.8-.6 1.3-.4l3 1.2c.5.2.8.8.6 1.3l-.6 1.9c-.2.7-.8 1.1-1.5 1.1C11.5 19.1 4.9 12.5 4.9 5.3c0-.7.4-1.3 1.1-1.5Z"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linejoin="round"
                />
              </svg>
              <span>{{ user.phone }}</span>
            </div>
          </div>
          <div class="profile-head__actions">
            <span class="profile-head__badge">{{ ordersCountLabel }}</span>
            <button type="button" class="profile-head__logout" @click="logout">
              Выйти
            </button>
          </div>
        </header>

        <section class="profile-summary" aria-label="Сводка по заказам">
          <div class="profile-summary__card">
            <span class="profile-summary__label">Всего заказов</span>
            <strong class="profile-summary__value">{{ statusCounts.all }}</strong>
          </div>
          <div class="profile-summary__card">
            <span class="profile-summary__label">В доставке</span>
            <strong class="profile-summary__value">{{ statusCounts.delivering }}</strong>
          </div>
          <div class="profile-summary__card">
            <span class="profile-summary__label">Доставлено</span>
            <strong class="profile-summary__value">{{ statusCounts.delivered }}</strong>
          </div>
          <div class="profile-summary__card">
            <span class="profile-summary__label">Отменено</span>
            <strong class="profile-summary__value">{{ statusCounts.cancelled }}</strong>
          </div>
        </section>

        <section class="profile-orders" aria-labelledby="profile-orders-title">
          <div class="profile-orders__head">
            <div>
              <h2 id="profile-orders-title" class="profile-orders__title">История заказов</h2>
              <p class="profile-orders__subtitle">Все ваши покупки в одном месте</p>
            </div>
            <span class="profile-orders__count">{{ ordersCountLabel }}</span>
          </div>

          <div class="profile-filters" role="tablist" aria-label="Фильтр заказов по статусу">
            <button
              v-for="option in filterOptions"
              :key="option.value"
              type="button"
              class="profile-filters__button"
              :class="{ 'profile-filters__button--active': statusFilter === option.value }"
              role="tab"
              :aria-selected="statusFilter === option.value"
              @click="statusFilter = option.value"
            >
              {{ option.label }}
              <span class="profile-filters__count">{{ option.count }}</span>
            </button>
          </div>

          <div v-if="filteredOrders.length > 0" class="profile-orders__list">
            <article v-for="order in filteredOrders" :key="order.id" class="order-card">
              <header class="order-card__top">
                <div class="order-card__identity">
                  <span class="order-card__label">Заказ № {{ order.number || order.id }}</span>
                  <span class="order-card__date">{{ order.date }}</span>
                </div>
                <span class="order-card__status" :class="`order-card__status--${getOrderStatusTone(order.status)}`">
                  {{ getOrderStatusLabel(order.status) }}
                </span>
              </header>

              <div class="order-card__address">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M8 14.2s4.6-4.1 4.6-7.7a4.6 4.6 0 1 0-9.2 0C3.4 10.1 8 14.2 8 14.2Z"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linejoin="round"
                  />
                  <circle cx="8" cy="6.5" r="1.6" stroke="currentColor" stroke-width="1.6" />
                </svg>
                <span>{{ order.address }}</span>
              </div>

              <ul class="order-card__items">
                <li v-for="item in order.items" :key="item.id" class="order-item">
                  <div class="order-item__info">
                    <span class="order-item__name">{{ item.name }}</span>
                    <span class="order-item__meta">
                      {{ item.quantity }} шт. × {{ formatPrice(item.price) }}
                    </span>
                  </div>
                  <strong class="order-item__sum">{{ formatPrice(item.price * item.quantity) }}</strong>
                </li>
              </ul>

              <footer class="order-card__footer">
                <div class="order-card__total">
                  <span>Сумма заказа</span>
                  <strong>{{ formatPrice(order.total) }}</strong>
                </div>
                <button type="button" class="order-card__details" @click="openOrder(order)">
                  Подробнее
                </button>
              </footer>
            </article>
          </div>

          <div v-else class="orders-empty">
            <div class="orders-empty__icon" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5.5 8.5h13l-1 11h-11l-1-11Z"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
                <path
                  d="M9 8.5V7a3 3 0 0 1 6 0v1.5"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <h3 class="orders-empty__title">Заказов пока нет</h3>
            <p class="orders-empty__text">
              {{
                statusFilter === 'all'
                  ? 'Оформите первый заказ на главной странице — он появится здесь.'
                  : 'В этом статусе заказов пока нет. Выберите другой фильтр.'
              }}
            </p>
          </div>
        </section>
      </template>
    </section>

    <OrderDetailsModal
      :open="Boolean(activeOrder)"
      :order="activeOrder"
      @close="closeOrder"
    />
  </main>
</template>

<style scoped>
.profile-view {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 96px 24px 48px;
  overflow-x: hidden;
  background:
    radial-gradient(circle at 12% 10%, rgba(255, 59, 92, 0.07), transparent 28rem),
    radial-gradient(circle at 88% 92%, rgba(255, 59, 92, 0.05), transparent 26rem),
    var(--color-background);
}

.profile-view__back {
  position: fixed;
  top: 24px;
  left: 24px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  background: var(--color-surface);
  border-radius: 50%;
  box-shadow: 0 4px 18px rgba(31, 32, 36, 0.08);
  text-decoration: none;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.profile-view__back:hover {
  box-shadow: 0 8px 24px rgba(31, 32, 36, 0.13);
  transform: translateY(-2px);
}

.profile-view__back:active {
  transform: scale(0.96);
}

.profile-view__back:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 4px;
}

.profile-view__back-icon {
  width: 25px;
  height: auto;
  mix-blend-mode: multiply;
  pointer-events: none;
  user-select: none;
  transform: scaleX(-1);
}

.profile-card {
  width: min(100%, 980px);
  padding: 38px;
  background: var(--color-surface);
  border-radius: 30px;
  box-shadow: 0 6px 28px rgba(31, 32, 36, 0.06);
}

.profile-head {
  display: flex;
  align-items: center;
  gap: 22px;
  padding-bottom: 28px;
  border-bottom: 1px solid #efeff2;
}

.profile-head__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 84px;
  height: 84px;
  color: var(--color-brand);
  font-size: 26px;
  font-weight: 900;
  letter-spacing: -0.03em;
  background: rgba(255, 59, 92, 0.1);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(255, 59, 92, 0.11);
}

.profile-head__body {
  flex: 1;
  min-width: 0;
}

.profile-head__eyebrow {
  margin: 0 0 6px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.profile-head__name {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(28px, 4vw, 38px);
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.profile-head__email {
  margin: 8px 0 0;
  color: #5d6068;
  font-size: 15px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.profile-head__phone {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  color: #666970;
  font-size: 15px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.profile-head__phone svg {
  flex: none;
  color: var(--color-brand);
}

.profile-head__actions {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.profile-head__badge {
  padding: 10px 14px;
  color: #5c5f67;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  background: #f5f5f7;
  border-radius: 99px;
}

.profile-head__logout {
  padding: 8px 14px;
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(255, 59, 92, 0.09);
  border: 0;
  border-radius: 99px;
  transition: background-color 0.18s ease;
}

.profile-head__logout:hover {
  background: rgba(255, 59, 92, 0.16);
}

.profile-head__logout:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.profile-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 22px;
}

.profile-summary__card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 15px 16px;
  background: #f7f7f8;
  border-radius: 17px;
}

.profile-summary__label {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.profile-summary__value {
  color: var(--color-text);
  font-size: 25px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
}

.profile-orders {
  margin-top: 28px;
}

.profile-orders__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 0 2px;
}

.profile-orders__title {
  margin: 0;
  color: var(--color-text);
  font-size: 24px;
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.035em;
}

.profile-orders__subtitle {
  margin: 6px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.35;
}

.profile-orders__count {
  flex: none;
  padding: 7px 12px;
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 99px;
}

.profile-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.profile-filters__button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 13px;
  color: #5f626a;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 99px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.profile-filters__button:hover {
  color: var(--color-text);
  background: var(--color-control-hover);
}

.profile-filters__button--active {
  color: #ffffff;
  background: var(--color-brand);
}

.profile-filters__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.profile-filters__count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  font-size: 11px;
  font-weight: 800;
  background: rgba(31, 32, 36, 0.08);
  border-radius: 99px;
}

.profile-filters__button--active .profile-filters__count {
  background: rgba(255, 255, 255, 0.24);
}

.profile-orders__list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 18px;
}

.order-card {
  padding: 20px;
  background: #f7f7f8;
  border-radius: 22px;
}

.order-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.order-card__identity {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.order-card__label {
  color: var(--color-text);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.order-card__date {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.order-card__status {
  flex: none;
  padding: 6px 11px;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
  border-radius: 10px;
}

.order-card__status--brand {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.1);
}

.order-card__status--warning {
  color: #b26a00;
  background: rgba(255, 170, 0, 0.14);
}

.order-card__status--info {
  color: #1767b8;
  background: rgba(23, 103, 184, 0.11);
}

.order-card__status--success {
  color: #1f9d63;
  background: rgba(31, 157, 99, 0.11);
}

.order-card__status--danger {
  color: #c02648;
  background: rgba(255, 59, 92, 0.11);
}

.order-card__address {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 12px;
  color: #666970;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  background: var(--color-surface);
  border-radius: 13px;
}

.order-card__address svg {
  flex: none;
  margin-top: 1px;
  color: var(--color-muted);
}

.order-card__items {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0;
  margin: 14px 0 0;
  list-style: none;
}

.order-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.order-item__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.order-item__name {
  color: #3e4047;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.order-item__meta {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
}

.order-item__sum {
  flex: none;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
}

.order-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid #e9e9ec;
}

.order-card__total {
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: #666970;
  font-size: 12px;
  font-weight: 600;
}

.order-card__total strong {
  color: var(--color-text);
  font-size: 20px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.order-card__details {
  min-height: 42px;
  padding: 0 16px;
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  background: var(--color-surface);
  border: 1.5px solid rgba(255, 59, 92, 0.3);
  border-radius: 13px;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}

.order-card__details:hover {
  background: rgba(255, 59, 92, 0.07);
  border-color: rgba(255, 59, 92, 0.5);
}

.order-card__details:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.orders-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 20px;
  margin-top: 18px;
  text-align: center;
  background: #f7f7f8;
  border-radius: 22px;
}

.orders-empty__icon {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.orders-empty__title {
  margin: 16px 0 0;
  color: var(--color-text);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.orders-empty__text {
  max-width: 360px;
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}

.profile-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 12px;
  text-align: center;
}

.profile-error__icon {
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

.profile-error__title {
  margin: 16px 0 0;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: -0.035em;
}

.profile-error__text {
  max-width: 380px;
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}

.profile-error__retry {
  margin-top: 18px;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 14px;
}

.profile-loading {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.profile-loading__head {
  display: flex;
  align-items: center;
  gap: 22px;
  padding-bottom: 30px;
  border-bottom: 1px solid #efeff2;
}

.profile-loading__lines {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
}

.profile-loading__avatar,
.profile-loading__line,
.profile-loading__block {
  background: linear-gradient(90deg, #f1f1f3 25%, #e6e6e9 37%, #f1f1f3 63%);
  background-size: 400% 100%;
  animation: profile-shimmer 1.3s ease infinite;
}

.profile-loading__avatar {
  flex: none;
  width: 84px;
  height: 84px;
  border-radius: 50%;
}

.profile-loading__line {
  height: 14px;
  border-radius: 7px;
}

.profile-loading__line--small {
  width: 30%;
  height: 10px;
}

.profile-loading__line--title {
  width: 52%;
  height: 30px;
  border-radius: 10px;
}

.profile-loading__line--phone {
  width: 38%;
}

.profile-loading__line--section {
  width: 32%;
  height: 24px;
  margin-top: 6px;
  border-radius: 9px;
}

.profile-loading__block {
  width: 100%;
  height: 170px;
  border-radius: 22px;
}

@keyframes profile-shimmer {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

@media (max-width: 700px) {
  .profile-view {
    align-items: flex-start;
    padding: 88px 14px 28px;
  }

  .profile-view__back {
    top: 16px;
    left: 16px;
    width: 50px;
    height: 50px;
  }

  .profile-view__back-icon {
    width: 22px;
  }

  .profile-card {
    padding: 24px 18px;
    border-radius: 24px;
  }

  .profile-head {
    flex-wrap: wrap;
    gap: 16px;
    padding-bottom: 22px;
  }

  .profile-head__actions {
    flex-direction: row;
    align-items: center;
    width: 100%;
  }

  .profile-head__avatar,
  .profile-loading__avatar {
    width: 68px;
    height: 68px;
  }

  .profile-head__avatar {
    font-size: 22px;
  }

  .profile-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .profile-orders {
    margin-top: 24px;
  }

  .profile-orders__title {
    font-size: 21px;
  }

  .profile-orders__subtitle {
    font-size: 13px;
  }

  .profile-orders__count {
    padding: 6px 10px;
    font-size: 12px;
  }

  .order-card {
    padding: 16px;
    border-radius: 18px;
  }

  .order-card__top {
    flex-wrap: wrap;
    gap: 8px;
  }

  .order-card__footer {
    align-items: flex-end;
  }

  .order-item {
    gap: 10px;
  }

  .order-item__name,
  .order-item__sum {
    font-size: 13px;
  }

  .order-card__total strong {
    font-size: 18px;
  }

  .profile-loading__head {
    gap: 16px;
    padding-bottom: 24px;
  }
}
</style>
