<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminOrderDetailsModal from '@/components/admin/AdminOrderDetailsModal.vue'
import {
  assignCourierToOrder,
  cancelAdminOrder,
  fetchAdminOrders,
  fetchCouriers,
  updateAdminOrderStatus,
} from '@/services/fakeApi'
import { formatPrice } from '@/services/catalogData'
import {
  ORDER_STATUS_OPTIONS,
  getOrderStatusLabel,
  getOrderStatusTone,
} from '@/constants/orderStatuses'

const route = useRoute()
const router = useRouter()

const orders = ref([])
const couriers = ref([])
const isLoading = ref(true)
const loadError = ref('')
const actionError = ref('')
const isSubmitting = ref(false)

const activeOrderId = ref('')
const statusFilter = ref('all')

const activeOrder = computed(
  () => orders.value.find((order) => order.id === activeOrderId.value) ?? null,
)

const filterOptions = computed(() => {
  const counts = { all: orders.value.length }

  for (const option of ORDER_STATUS_OPTIONS) {
    counts[option.value] = orders.value.filter((order) => order.status === option.value).length
  }

  return [
    { value: 'all', label: 'Все', count: counts.all },
    ...ORDER_STATUS_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: counts[option.value] ?? 0,
    })),
  ]
})

const filteredOrders = computed(() => {
  if (statusFilter.value === 'all') return orders.value
  return orders.value.filter((order) => order.status === statusFilter.value)
})

async function loadData() {
  isLoading.value = true
  loadError.value = ''

  try {
    const [ordersResponse, couriersResponse] = await Promise.all([
      fetchAdminOrders(),
      fetchCouriers(),
    ])
    orders.value = ordersResponse.orders.map((order) => ({ ...order }))
    couriers.value = couriersResponse.couriers.map((courier) => ({ ...courier }))
  } catch {
    loadError.value = 'Не удалось загрузить заказы. Попробуйте ещё раз.'
  } finally {
    isLoading.value = false
  }
}

function syncFilterFromRoute() {
  const queryStatus = String(route.query.status || 'all')
  const isValid = queryStatus === 'all' || ORDER_STATUS_OPTIONS.some((item) => item.value === queryStatus)
  statusFilter.value = isValid ? queryStatus : 'all'
}

function setFilter(value) {
  statusFilter.value = value
  const query = value === 'all' ? {} : { status: value }
  router.replace({ name: 'admin-orders', query })
}

function openOrder(order) {
  actionError.value = ''
  activeOrderId.value = order.id
}

function closeOrder() {
  if (!isSubmitting.value) {
    activeOrderId.value = ''
    actionError.value = ''
  }
}

function replaceOrder(updatedOrder) {
  const index = orders.value.findIndex((order) => order.id === updatedOrder.id)
  if (index !== -1) {
    orders.value[index] = { ...updatedOrder }
  }
}

async function handleAssignCourier({ orderId, courierId }) {
  if (isSubmitting.value) return

  isSubmitting.value = true
  actionError.value = ''
  try {
    const response = await assignCourierToOrder(orderId, courierId)
    replaceOrder(response.order)
  } catch (error) {
    actionError.value = error?.message || 'Не удалось назначить курьера.'
  } finally {
    isSubmitting.value = false
  }
}

async function handleChangeStatus({ orderId, status }) {
  if (isSubmitting.value) return

  isSubmitting.value = true
  actionError.value = ''
  try {
    const response = await updateAdminOrderStatus(orderId, status)
    replaceOrder(response.order)
  } catch (error) {
    actionError.value = error?.message || 'Не удалось изменить статус заказа.'
  } finally {
    isSubmitting.value = false
  }
}

async function handleCancelOrder({ orderId, reason }) {
  if (isSubmitting.value) return

  isSubmitting.value = true
  actionError.value = ''
  try {
    const response = await cancelAdminOrder(orderId, reason)
    replaceOrder(response.order)
    activeOrderId.value = ''
  } catch (error) {
    actionError.value = error?.message || 'Не удалось отменить заказ.'
  } finally {
    isSubmitting.value = false
  }
}

watch(() => route.query.status, syncFilterFromRoute)
onMounted(async () => {
  syncFilterFromRoute()
  await loadData()
})
</script>

<template>
  <div class="admin-orders">
    <section class="admin-panel">
      <div class="admin-panel__head">
        <div>
          <p class="admin-panel__eyebrow">Заказы</p>
          <h1 class="admin-panel__title">Управление заказами</h1>
          <p class="admin-panel__subtitle">
            Все заказы сервиса, фильтр по статусу и переход к подробной информации
          </p>
        </div>
        <button type="button" class="admin-panel__refresh" :disabled="isLoading" @click="loadData">
          Обновить
        </button>
      </div>

      <div class="admin-filters" role="tablist" aria-label="Фильтр заказов по статусу">
        <button
          v-for="option in filterOptions"
          :key="option.value"
          type="button"
          class="admin-filters__button"
          :class="{ 'admin-filters__button--active': statusFilter === option.value }"
          role="tab"
          :aria-selected="statusFilter === option.value"
          @click="setFilter(option.value)"
        >
          {{ option.label }}
          <span class="admin-filters__count">{{ option.count }}</span>
        </button>
      </div>

      <div v-if="isLoading" class="admin-orders__skeleton" aria-label="Загружаем заказы">
        <div v-for="n in 5" :key="n" class="admin-orders__skeleton-row">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>

      <div v-else-if="loadError" class="admin-error" role="alert">
        <div class="admin-error__icon" aria-hidden="true">!</div>
        <h2 class="admin-error__title">Заказы недоступны</h2>
        <p class="admin-error__text">{{ loadError }}</p>
        <button type="button" class="primary-button admin-error__button" @click="loadData">
          Повторить
        </button>
      </div>

      <div v-else-if="filteredOrders.length === 0" class="admin-empty">
        <div class="admin-empty__icon" aria-hidden="true">≡</div>
        <h2 class="admin-empty__title">Заказов нет</h2>
        <p class="admin-empty__text">
          {{
            statusFilter === 'all'
              ? 'Пока нет ни одного заказа.'
              : 'В этом статусе заказов пока нет. Выберите другой фильтр.'
          }}
        </p>
      </div>

      <template v-else>
        <div class="admin-orders__table" role="table" aria-label="Список заказов">
          <div class="admin-orders__row admin-orders__row--head" role="row">
            <span role="columnheader">Заказ</span>
            <span role="columnheader">Клиент</span>
            <span role="columnheader">Статус</span>
            <span role="columnheader">Курьер</span>
            <span role="columnheader">Сумма</span>
            <span role="columnheader"></span>
          </div>

          <article
            v-for="order in filteredOrders"
            :key="order.id"
            class="admin-orders__row"
            role="row"
          >
            <div class="admin-orders__cell admin-orders__cell--order" role="cell">
              <strong>№ {{ order.number || order.id }}</strong>
              <span>{{ order.date }}</span>
            </div>

            <div class="admin-orders__cell" role="cell" data-label="Клиент">
              <span class="admin-orders__value">{{ order.customer?.name || '—' }}</span>
              <span class="admin-orders__subvalue">{{ order.customer?.phone || '' }}</span>
            </div>

            <div class="admin-orders__cell" role="cell" data-label="Статус">
              <span
                class="admin-orders__status"
                :class="`admin-orders__status--${getOrderStatusTone(order.status)}`"
              >
                {{ getOrderStatusLabel(order.status) }}
              </span>
            </div>

            <div class="admin-orders__cell" role="cell" data-label="Курьер">
              <span class="admin-orders__value">{{ order.courier?.name || 'Не назначен' }}</span>
            </div>

            <div class="admin-orders__cell" role="cell" data-label="Сумма">
              <span class="admin-orders__value admin-orders__value--sum">
                {{ formatPrice(order.total) }}
              </span>
            </div>

            <div class="admin-orders__cell admin-orders__cell--action" role="cell">
              <button type="button" class="admin-orders__details" @click="openOrder(order)">
                Подробнее
              </button>
            </div>
          </article>
        </div>
      </template>
    </section>

    <AdminOrderDetailsModal
      :open="Boolean(activeOrder)"
      :order="activeOrder"
      :couriers="couriers"
      :is-submitting="isSubmitting"
      :error-message="actionError"
      @close="closeOrder"
      @assign-courier="handleAssignCourier"
      @change-status="handleChangeStatus"
      @cancel-order="handleCancelOrder"
    />
  </div>
</template>

<style scoped>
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

.admin-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.admin-filters__button {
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

.admin-filters__button:hover {
  color: var(--color-text);
  background: var(--color-control-hover);
}

.admin-filters__button--active {
  color: #ffffff;
  background: var(--color-brand);
}

.admin-filters__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-filters__count {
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

.admin-filters__button--active .admin-filters__count {
  background: rgba(255, 255, 255, 0.24);
}

.admin-orders__table {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
}

.admin-orders__row {
  display: grid;
  grid-template-columns: minmax(150px, 1.1fr) minmax(140px, 1.1fr) minmax(110px, 0.8fr) minmax(130px, 1fr) minmax(90px, 0.7fr) auto;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
  background: #f7f7f8;
  border-radius: 16px;
}

.admin-orders__row--head {
  padding: 0 16px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 700;
  background: transparent;
}

.admin-orders__cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.admin-orders__cell--order strong {
  color: var(--color-text);
  font-size: 14px;
  font-weight: 800;
}

.admin-orders__cell--order span {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
}

.admin-orders__value {
  color: var(--color-text);
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.admin-orders__value--sum {
  font-weight: 800;
  white-space: nowrap;
}

.admin-orders__subvalue {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
}

.admin-orders__status {
  align-self: flex-start;
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  border-radius: 9px;
}

.admin-orders__status--brand {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.1);
}

.admin-orders__status--warning {
  color: #b26a00;
  background: rgba(255, 170, 0, 0.14);
}

.admin-orders__status--info {
  color: #1767b8;
  background: rgba(23, 103, 184, 0.11);
}

.admin-orders__status--success {
  color: #1f9d63;
  background: rgba(31, 157, 99, 0.11);
}

.admin-orders__status--danger {
  color: #c02648;
  background: rgba(255, 59, 92, 0.11);
}

.admin-orders__cell--action {
  align-items: flex-end;
}

.admin-orders__details {
  min-height: 38px;
  padding: 0 13px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-surface);
  border: 1.5px solid rgba(255, 59, 92, 0.3);
  border-radius: 11px;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}

.admin-orders__details:hover {
  background: rgba(255, 59, 92, 0.07);
  border-color: rgba(255, 59, 92, 0.5);
}

.admin-orders__details:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-orders__skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
}

.admin-orders__skeleton-row {
  display: grid;
  grid-template-columns: 1.2fr 1fr 0.8fr;
  gap: 18px;
  padding: 20px 16px;
  background: #f7f7f8;
  border-radius: 16px;
}

.admin-orders__skeleton-row span {
  height: 14px;
  background: linear-gradient(90deg, #ededf0 25%, #e1e1e5 37%, #ededf0 63%);
  background-size: 400% 100%;
  border-radius: 7px;
  animation: admin-orders-shimmer 1.3s ease infinite;
}

@keyframes admin-orders-shimmer {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

.admin-error,
.admin-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 16px 16px;
  text-align: center;
}

.admin-error__icon,
.admin-empty__icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  color: var(--color-brand);
  font-size: 24px;
  font-weight: 900;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.admin-error__title,
.admin-empty__title {
  margin: 14px 0 0;
  font-size: 21px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.admin-error__text,
.admin-empty__text {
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

@media (max-width: 1080px) {
  .admin-orders__row {
    grid-template-columns: minmax(130px, 1fr) minmax(130px, 1fr) auto auto;
  }

  .admin-orders__row--head {
    display: none;
  }

  .admin-orders__cell[data-label='Курьер'] {
    grid-column: 1 / 2;
  }

  .admin-orders__cell[data-label='Курьер']::before {
    content: attr(data-label);
    color: var(--color-muted);
    font-size: 11px;
    font-weight: 700;
  }

  .admin-orders__cell[data-label='Статус']::before,
  .admin-orders__cell[data-label='Сумма']::before,
  .admin-orders__cell[data-label='Клиент']::before {
    content: attr(data-label);
    color: var(--color-muted);
    font-size: 11px;
    font-weight: 700;
  }
}

@media (max-width: 720px) {
  .admin-panel {
    padding: 18px 14px;
    border-radius: 22px;
  }

  .admin-panel__head {
    flex-wrap: wrap;
  }

  .admin-orders__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .admin-orders__cell--order,
  .admin-orders__cell--action {
    grid-column: 1 / -1;
  }

  .admin-orders__cell--action {
    align-items: stretch;
  }

  .admin-orders__details {
    width: 100%;
  }
}
</style>
